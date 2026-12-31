// funstd/supabase — Thin ESM adapter over @supabase/supabase-js.
//
// Zero import-time side effects: no client is created until `init(url, key)`,
// `createClient(url, key)`, or `createServerClient(url, key, accessToken)` is
// called. Realtime & auth subscriptions return cleanup functions so .fun's
// `mount` directive unsubscribes automatically on unmount.

import { createClient as createSupabaseClient } from "@supabase/supabase-js";

let singleton = null;
let authListeners = new Set();

function requireSingleton() {
  if (!singleton) {
    throw new Error("supabase.init(url, anonKey) must be called before using Supabase");
  }
  return singleton;
}

function requireHandle(sb) {
  if (!sb) {
    throw new Error("supabase client handle is null or undefined");
  }
  return sb;
}

function mapUser(u) {
  if (!u) return null;
  return {
    id: String(u.id ?? ""),
    aud: String(u.aud ?? ""),
    role: String(u.role ?? ""),
    email: String(u.email ?? ""),
    phone: String(u.phone ?? ""),
    confirmedAt: u.confirmed_at != null ? String(u.confirmed_at) : null,
    emailConfirmedAt: u.email_confirmed_at != null ? String(u.email_confirmed_at) : null,
    phoneConfirmedAt: u.phone_confirmed_at != null ? String(u.phone_confirmed_at) : null,
    lastSignInAt: u.last_sign_in_at != null ? String(u.last_sign_in_at) : null,
    createdAt: String(u.created_at ?? ""),
    updatedAt: u.updated_at != null ? String(u.updated_at) : null,
    isAnonymous: Boolean(u.is_anonymous),
    appMetadataJson: JSON.stringify(u.app_metadata ?? {}),
    userMetadataJson: JSON.stringify(u.user_metadata ?? {}),
  };
}

function errMsg(err) {
  if (!err) return null;
  return String(err.message || err);
}

function okResult(value) {
  return { status: "ok", value };
}

function errResult(err) {
  const message = errMsg(err) || "Unknown error";
  const status = err && typeof err.status === "number" ? err.status : null;
  return { status: "error", error: { message, status } };
}

// --- Client constructors & singleton setup ---

export function createClient(url, anonKey) {
  return createSupabaseClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: "pkce",
    },
  });
}

// Stateless per-request SSR client (no session persistence or token refresh).
// Pass an access token (e.g. from `cookie("sb-access-token")`) to query with
// the user's RLS context without leaking sessions across concurrent requests.
export function createServerClient(url, anonKey, accessToken = null) {
  const opts = {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  };
  if (accessToken) {
    opts.global = {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    };
  }
  return createSupabaseClient(url, anonKey, opts);
}

export function init(url, anonKey) {
  if (!url || !anonKey) return;
  singleton = createClient(url, anonKey);
  // Notify any mounted auth listeners that a client is now ready.
  for (const attach of authListeners) {
    attach();
  }
}

export function isConfigured() {
  return singleton !== null;
}

export function currentOrigin() {
  return typeof window !== "undefined" ? window.location.origin : "";
}

// --- Auth ---

export async function clientGetUser(sb) {
  if (!sb) return null;
  try {
    const { data, error } = await sb.auth.getUser();
    if (error || !data?.user) return null;
    return mapUser(data.user);
  } catch (_) {
    return null;
  }
}

export async function getUser() {
  return clientGetUser(singleton);
}

export async function clientSignUp(sb, email, password) {
  try {
    const { data, error } = await requireHandle(sb).auth.signUp({ email, password });
    return { user: mapUser(data?.user), error: errMsg(error) };
  } catch (e) {
    return { user: null, error: errMsg(e) };
  }
}

export async function signUp(email, password) {
  try {
    return await clientSignUp(requireSingleton(), email, password);
  } catch (e) {
    return { user: null, error: errMsg(e) };
  }
}

export async function clientSignIn(sb, email, password) {
  try {
    const { data, error } = await requireHandle(sb).auth.signInWithPassword({ email, password });
    return { user: mapUser(data?.user), error: errMsg(error) };
  } catch (e) {
    return { user: null, error: errMsg(e) };
  }
}

export async function signIn(email, password) {
  try {
    return await clientSignIn(requireSingleton(), email, password);
  } catch (e) {
    return { user: null, error: errMsg(e) };
  }
}

export async function clientSignInWithOtp(sb, email) {
  try {
    const { error } = await requireHandle(sb).auth.signInWithOtp({ email });
    return errMsg(error);
  } catch (e) {
    return errMsg(e);
  }
}

export async function signInWithOtp(email) {
  try {
    return await clientSignInWithOtp(requireSingleton(), email);
  } catch (e) {
    return errMsg(e);
  }
}

export async function clientSignInWithOAuth(sb, provider, redirectTo = "") {
  try {
    const opts = redirectTo ? { options: { redirectTo } } : {};
    const { error } = await requireHandle(sb).auth.signInWithOAuth({ provider, ...opts });
    return errMsg(error);
  } catch (e) {
    return errMsg(e);
  }
}

export async function signInWithOAuth(provider, redirectTo = "") {
  try {
    return await clientSignInWithOAuth(requireSingleton(), provider, redirectTo);
  } catch (e) {
    return errMsg(e);
  }
}

// Completes an OAuth redirect on `/auth/callback` (handles PKCE `?code=...`,
// implicit `#access_token=...`, and provider `?error_description=...`).
export async function clientFinishOAuthCallback(sb) {
  try {
    const c = requireHandle(sb);
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const oauthErr = params.get("error_description") || params.get("error");
      if (oauthErr) {
        return { user: null, error: oauthErr };
      }
      const code = params.get("code");
      if (code) {
        const { data, error } = await c.auth.exchangeCodeForSession(code);
        if (error) {
          // If detectSessionInUrl already exchanged the code, fall back to getSession.
          const existing = await c.auth.getSession();
          if (existing.data?.session?.user) {
            return { user: mapUser(existing.data.session.user), error: null };
          }
          return { user: null, error: errMsg(error) };
        }
        return { user: mapUser(data?.user || data?.session?.user), error: null };
      }
    }
    const { data, error } = await c.auth.getSession();
    if (error) return { user: null, error: errMsg(error) };
    return { user: mapUser(data?.session?.user), error: null };
  } catch (e) {
    return { user: null, error: errMsg(e) };
  }
}

export async function finishOAuthCallback() {
  try {
    return await clientFinishOAuthCallback(requireSingleton());
  } catch (e) {
    return { user: null, error: errMsg(e) };
  }
}

export async function clientSignOut(sb) {
  try {
    const { error } = await requireHandle(sb).auth.signOut();
    return errMsg(error);
  } catch (e) {
    return errMsg(e);
  }
}

export async function signOut() {
  try {
    return await clientSignOut(requireSingleton());
  } catch (e) {
    return errMsg(e);
  }
}

// Mount action: subscribes to auth state changes on a Client handle.
export function clientOnAuthChange(_el, sb, cb) {
  if (!sb) return () => {};
  const { data } = sb.auth.onAuthStateChange((_event, session) => {
    cb(mapUser(session?.user));
  });
  const sub = data?.subscription || null;
  return () => {
    sub?.unsubscribe();
  };
}

// Mount action: subscribes to auth state changes on the singleton client.
export function onAuthChange(_el, cb) {
  let sub = null;
  const attach = () => {
    if (sub) {
      sub.unsubscribe();
      sub = null;
    }
    if (!singleton) return;
    const { data } = singleton.auth.onAuthStateChange((_event, session) => {
      cb(mapUser(session?.user));
    });
    sub = data?.subscription || null;
  };
  authListeners.add(attach);
  attach();
  return () => {
    authListeners.delete(attach);
    sub?.unsubscribe();
  };
}

// --- Database (PostgREST) ---

export async function clientSelect(sb, table, opts = {}) {
  try {
    let q = requireHandle(sb).from(table).select(opts?.columns || "*");
    for (const f of opts?.filters || []) {
      const op = f.op || "eq";
      if (typeof q[op] === "function") {
        q = q[op](f.column, f.value);
      }
    }
    if (opts?.orderBy) {
      q = q.order(opts.orderBy, { ascending: opts.ascending !== false });
    }
    if (opts?.limit && opts.limit > 0) {
      q = q.limit(opts.limit);
    }
    const { data, error } = await q;
    return error ? errResult(error) : okResult(data ?? []);
  } catch (e) {
    return errResult(e);
  }
}

export async function select(table, opts = {}) {
  try {
    return await clientSelect(requireSingleton(), table, opts);
  } catch (e) {
    return errResult(e);
  }
}

export async function clientInsert(sb, table, row) {
  try {
    const { error } = await requireHandle(sb).from(table).insert(row);
    return error ? errResult(error) : okResult(undefined);
  } catch (e) {
    return errResult(e);
  }
}

export async function insert(table, row) {
  try {
    return await clientInsert(requireSingleton(), table, row);
  } catch (e) {
    return errResult(e);
  }
}

export async function clientInsertReturning(sb, table, row) {
  try {
    const { data, error } = await requireHandle(sb).from(table).insert(row).select().single();
    return error ? errResult(error) : okResult(data);
  } catch (e) {
    return errResult(e);
  }
}

export async function insertReturning(table, row) {
  try {
    return await clientInsertReturning(requireSingleton(), table, row);
  } catch (e) {
    return errResult(e);
  }
}

export async function clientUpdate(sb, table, id, patch, idColumn = "id") {
  try {
    const { error } = await requireHandle(sb).from(table).update(patch).eq(idColumn, id);
    return error ? errResult(error) : okResult(undefined);
  } catch (e) {
    return errResult(e);
  }
}

export async function update(table, id, patch, idColumn = "id") {
  try {
    return await clientUpdate(requireSingleton(), table, id, patch, idColumn);
  } catch (e) {
    return errResult(e);
  }
}

export async function clientUpdateReturning(sb, table, id, patch, idColumn = "id") {
  try {
    const { data, error } = await requireHandle(sb).from(table).update(patch).eq(idColumn, id).select().single();
    return error ? errResult(error) : okResult(data);
  } catch (e) {
    return errResult(e);
  }
}

export async function updateReturning(table, id, patch, idColumn = "id") {
  try {
    return await clientUpdateReturning(requireSingleton(), table, id, patch, idColumn);
  } catch (e) {
    return errResult(e);
  }
}

export async function clientUpsert(sb, table, row) {
  try {
    const { error } = await requireHandle(sb).from(table).upsert(row);
    return error ? errResult(error) : okResult(undefined);
  } catch (e) {
    return errResult(e);
  }
}

export async function upsert(table, row) {
  try {
    return await clientUpsert(requireSingleton(), table, row);
  } catch (e) {
    return errResult(e);
  }
}

export async function clientUpsertReturning(sb, table, row) {
  try {
    const { data, error } = await requireHandle(sb).from(table).upsert(row).select().single();
    return error ? errResult(error) : okResult(data);
  } catch (e) {
    return errResult(e);
  }
}

export async function upsertReturning(table, row) {
  try {
    return await clientUpsertReturning(requireSingleton(), table, row);
  } catch (e) {
    return errResult(e);
  }
}

export async function clientRemove(sb, table, id, idColumn = "id") {
  try {
    const { error } = await requireHandle(sb).from(table).delete().eq(idColumn, id);
    return error ? errResult(error) : okResult(undefined);
  } catch (e) {
    return errResult(e);
  }
}

export async function remove(table, id, idColumn = "id") {
  try {
    return await clientRemove(requireSingleton(), table, id, idColumn);
  } catch (e) {
    return errResult(e);
  }
}

export async function clientRpc(sb, fnName, params) {
  try {
    const { data, error } = await requireHandle(sb).rpc(fnName, params ?? {});
    return error ? errResult(error) : okResult(data);
  } catch (e) {
    return errResult(e);
  }
}

export async function rpc(fnName, params) {
  try {
    return await clientRpc(requireSingleton(), fnName, params);
  } catch (e) {
    return errResult(e);
  }
}

// --- Realtime ---

// Mount action: subscribes to Postgres changes on a table for a Client handle.
export function clientSubscribeTable(_el, sb, table, onChange, event = "*") {
  if (!sb) return () => {};
  const channel = sb
    .channel(`fun-${table}-${Math.random().toString(36).slice(2, 8)}`)
    .on(
      "postgres_changes",
      { event: event || "*", schema: "public", table },
      (payload) => onChange(JSON.stringify(payload)),
    )
    .subscribe();
  return () => {
    sb.removeChannel(channel);
  };
}

// Mount action: subscribes to Postgres changes on the singleton client.
export function subscribeTable(el, table, onChange, event = "*") {
  return clientSubscribeTable(el, singleton, table, onChange, event);
}

// --- Storage ---

export function clientPublicUrl(sb, bucket, path) {
  if (!sb) return "";
  const { data } = sb.storage.from(bucket).getPublicUrl(path);
  return String(data?.publicUrl ?? "");
}

export function publicUrl(bucket, path) {
  return clientPublicUrl(singleton, bucket, path);
}

export async function clientRemoveFile(sb, bucket, path) {
  try {
    const { error } = await requireHandle(sb).storage.from(bucket).remove([path]);
    return errMsg(error);
  } catch (e) {
    return errMsg(e);
  }
}

export async function removeFile(bucket, path) {
  try {
    return await clientRemoveFile(requireSingleton(), bucket, path);
  } catch (e) {
    return errMsg(e);
  }
}
