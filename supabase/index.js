// funstd/supabase — Thin ESM adapter over @supabase/supabase-js.
//
// Zero import-time side effects: no client is created until `init(url, key)`
// is called. Realtime & auth subscriptions return cleanup functions so .fun's
// `mount` directive unsubscribes automatically on unmount.

import { createClient } from "@supabase/supabase-js";

let client = null;
let authListeners = new Set();

function requireClient() {
  if (!client) {
    throw new Error("supabase.init(url, anonKey) must be called before using Supabase");
  }
  return client;
}

function mapUser(u) {
  if (!u) return null;
  const meta = u.user_metadata || {};
  return {
    id: String(u.id ?? ""),
    email: String(u.email ?? ""),
    name: String(meta.full_name ?? meta.name ?? meta.user_name ?? u.email ?? ""),
    username: String(meta.user_name ?? meta.preferred_username ?? ""),
    avatarUrl: String(meta.avatar_url ?? meta.picture ?? ""),
    provider: String(u.app_metadata?.provider ?? ""),
    createdAt: String(u.created_at ?? ""),
  };
}

function errMsg(err) {
  if (!err) return null;
  return String(err.message || err);
}

// --- Client setup ---

export function init(url, anonKey) {
  if (!url || !anonKey) return;
  client = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: "pkce",
    },
  });
  // Notify any mounted auth listeners that a client is now ready.
  for (const attach of authListeners) {
    attach();
  }
}

export function isConfigured() {
  return client !== null;
}

export function currentOrigin() {
  return typeof window !== "undefined" ? window.location.origin : "";
}

// --- Auth ---

export async function getUser() {
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  if (error || !data?.user) return null;
  return mapUser(data.user);
}

export async function signUp(email, password) {
  try {
    const sb = requireClient();
    const { data, error } = await sb.auth.signUp({ email, password });
    return { user: mapUser(data?.user), error: errMsg(error) };
  } catch (e) {
    return { user: null, error: errMsg(e) };
  }
}

export async function signIn(email, password) {
  try {
    const sb = requireClient();
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    return { user: mapUser(data?.user), error: errMsg(error) };
  } catch (e) {
    return { user: null, error: errMsg(e) };
  }
}

export async function signInWithOtp(email) {
  try {
    const sb = requireClient();
    const { error } = await sb.auth.signInWithOtp({ email });
    return errMsg(error);
  } catch (e) {
    return errMsg(e);
  }
}

export async function signInWithOAuth(provider, redirectTo = "") {
  try {
    const sb = requireClient();
    const opts = redirectTo ? { options: { redirectTo } } : {};
    const { error } = await sb.auth.signInWithOAuth({ provider, ...opts });
    return errMsg(error);
  } catch (e) {
    return errMsg(e);
  }
}

// Completes an OAuth redirect on `/auth/callback` (handles PKCE `?code=...`,
// implicit `#access_token=...`, and provider `?error_description=...`).
export async function finishOAuthCallback() {
  try {
    const sb = requireClient();
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const oauthErr = params.get("error_description") || params.get("error");
      if (oauthErr) {
        return { user: null, error: oauthErr };
      }
      const code = params.get("code");
      if (code) {
        const { data, error } = await sb.auth.exchangeCodeForSession(code);
        if (error) {
          // If detectSessionInUrl already exchanged the code, fall back to getSession.
          const existing = await sb.auth.getSession();
          if (existing.data?.session?.user) {
            return { user: mapUser(existing.data.session.user), error: null };
          }
          return { user: null, error: errMsg(error) };
        }
        return { user: mapUser(data?.user || data?.session?.user), error: null };
      }
    }
    const { data, error } = await sb.auth.getSession();
    if (error) return { user: null, error: errMsg(error) };
    return { user: mapUser(data?.session?.user), error: null };
  } catch (e) {
    return { user: null, error: errMsg(e) };
  }
}

export async function signOut() {
  try {
    const sb = requireClient();
    const { error } = await sb.auth.signOut();
    return errMsg(error);
  } catch (e) {
    return errMsg(e);
  }
}

// Mount action: subscribes to auth state changes and cleans up on unmount.
export function onAuthChange(_el, cb) {
  let sub = null;
  const attach = () => {
    if (sub) {
      sub.unsubscribe();
      sub = null;
    }
    if (!client) return;
    const { data } = client.auth.onAuthStateChange((_event, session) => {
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

export async function selectJson(table, opts = {}) {
  try {
    const sb = requireClient();
    let q = sb.from(table).select(opts?.columns || "*");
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
    return { data: JSON.stringify(data ?? []), error: errMsg(error) };
  } catch (e) {
    return { data: "[]", error: errMsg(e) };
  }
}

export async function insertJson(table, rowJson) {
  try {
    const sb = requireClient();
    const payload = JSON.parse(rowJson);
    const { data, error } = await sb.from(table).insert(payload).select();
    return { data: JSON.stringify(data ?? []), error: errMsg(error) };
  } catch (e) {
    return { data: "[]", error: errMsg(e) };
  }
}

export async function updateJson(table, id, patchJson, idColumn = "id") {
  try {
    const sb = requireClient();
    const patch = JSON.parse(patchJson);
    const { data, error } = await sb.from(table).update(patch).eq(idColumn, id).select();
    return { data: JSON.stringify(data ?? []), error: errMsg(error) };
  } catch (e) {
    return { data: "[]", error: errMsg(e) };
  }
}

export async function upsertJson(table, rowJson) {
  try {
    const sb = requireClient();
    const payload = JSON.parse(rowJson);
    const { data, error } = await sb.from(table).upsert(payload).select();
    return { data: JSON.stringify(data ?? []), error: errMsg(error) };
  } catch (e) {
    return { data: "[]", error: errMsg(e) };
  }
}

export async function remove(table, id, idColumn = "id") {
  try {
    const sb = requireClient();
    const { error } = await sb.from(table).delete().eq(idColumn, id);
    return errMsg(error);
  } catch (e) {
    return errMsg(e);
  }
}

export async function rpcJson(fnName, paramsJson = "{}") {
  try {
    const sb = requireClient();
    const params = paramsJson ? JSON.parse(paramsJson) : {};
    const { data, error } = await sb.rpc(fnName, params);
    return { data: JSON.stringify(data ?? null), error: errMsg(error) };
  } catch (e) {
    return { data: "null", error: errMsg(e) };
  }
}

// --- Realtime ---

// Mount action: subscribes to Postgres changes on a table and removes the
// channel automatically on unmount.
export function subscribeTable(_el, table, onChange, event = "*") {
  if (!client) return () => {};
  const sb = client;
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

// --- Storage ---

export function publicUrl(bucket, path) {
  if (!client) return "";
  const { data } = client.storage.from(bucket).getPublicUrl(path);
  return String(data?.publicUrl ?? "");
}

export async function removeFile(bucket, path) {
  try {
    const sb = requireClient();
    const { error } = await sb.storage.from(bucket).remove([path]);
    return errMsg(error);
  } catch (e) {
    return errMsg(e);
  }
}
