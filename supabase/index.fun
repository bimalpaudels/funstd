// funstd/supabase — Typed Supabase Auth, Database, Realtime & Storage for .fun.
//
// Zero import-time side effects. Use either:
// - The convenient browser singleton: `supabase.init(url, anonKey)`, then
//   `supabase.getUser()`, `supabase.selectJson(...)`, etc.
// - Isolated opaque `supabase.Client` handles (for multiple projects or
//   concurrent SSR requests): `let sb = supabase.createClient(url, anonKey)`
//   or `supabase.createServerClient(url, anonKey, cookie("sb-access-token"))`,
//   then `supabase.clientGetUser(sb)`, `supabase.clientSelectJson(sb, ...)`.
//
// All `async fn` calls are auto-awaited by .fun. Realtime and auth listeners
// are `mount` actions that automatically clean up on unmount.

// Faithful GoTrue User schema. Parse `userMetadataJson` / `appMetadataJson`
// with `json.parse(...) as MyMeta` for provider-specific or custom claims.
pub model User {
  id: String
  aud: String
  role: String
  email: String
  phone: String
  confirmedAt: String?
  emailConfirmedAt: String?
  phoneConfirmedAt: String?
  lastSignInAt: String?
  createdAt: String
  updatedAt: String?
  isAnonymous: Bool
  appMetadataJson: String
  userMetadataJson: String
}

pub model AuthResult {
  user: User?
  error: String?
}

pub model Filter {
  column: String
  op: String
  value: String
}

pub model QueryOptions {
  columns: String?
  filters: [Filter]?
  orderBy: String?
  ascending: Bool?
  limit: Int?
}

pub model DbResult {
  data: String
  error: String?
}

pub extern from "./index.js" {
  // Opaque handle for isolated / per-request SSR clients
  type Client

  // Client constructors (multi-instance & SSR-safe)
  fn createClient(url: String, anonKey: String) -> Client
  fn createServerClient(url: String, anonKey: String, accessToken: String? = none) -> Client

  // Browser singleton setup
  fn init(url: String, anonKey: String)
  fn isConfigured() -> Bool
  fn currentOrigin() -> String

  // Auth — singleton (auto-awaited)
  async fn getUser() -> User?
  async fn signUp(email: String, password: String) -> AuthResult
  async fn signIn(email: String, password: String) -> AuthResult
  async fn signInWithOtp(email: String) -> String?
  async fn signInWithOAuth(provider: String, redirectTo: String = "") -> String?
  async fn finishOAuthCallback() -> AuthResult
  async fn signOut() -> String?
  fn onAuthChange(el: Element, cb: fn(User?) -> Void)

  // Auth — isolated Client handle (auto-awaited)
  async fn clientGetUser(client: Client) -> User?
  async fn clientSignUp(client: Client, email: String, password: String) -> AuthResult
  async fn clientSignIn(client: Client, email: String, password: String) -> AuthResult
  async fn clientSignInWithOtp(client: Client, email: String) -> String?
  async fn clientSignInWithOAuth(client: Client, provider: String, redirectTo: String = "") -> String?
  async fn clientFinishOAuthCallback(client: Client) -> AuthResult
  async fn clientSignOut(client: Client) -> String?
  fn clientOnAuthChange(el: Element, client: Client, cb: fn(User?) -> Void)

  // Database — singleton (PostgREST, auto-awaited)
  async fn selectJson(table: String, opts: QueryOptions = {}) -> DbResult
  async fn insertJson(table: String, rowJson: String) -> DbResult
  async fn updateJson(table: String, id: String, patchJson: String, idColumn: String = "id") -> DbResult
  async fn upsertJson(table: String, rowJson: String) -> DbResult
  async fn remove(table: String, id: String, idColumn: String = "id") -> String?
  async fn rpcJson(fnName: String, paramsJson: String = "") -> DbResult

  // Database — isolated Client handle (PostgREST, auto-awaited)
  async fn clientSelectJson(client: Client, table: String, opts: QueryOptions = {}) -> DbResult
  async fn clientInsertJson(client: Client, table: String, rowJson: String) -> DbResult
  async fn clientUpdateJson(client: Client, table: String, id: String, patchJson: String, idColumn: String = "id") -> DbResult
  async fn clientUpsertJson(client: Client, table: String, rowJson: String) -> DbResult
  async fn clientRemove(client: Client, table: String, id: String, idColumn: String = "id") -> String?
  async fn clientRpcJson(client: Client, fnName: String, paramsJson: String = "") -> DbResult

  // Realtime (mount actions — auto-unsubscribe on unmount)
  fn subscribeTable(el: Element, table: String, onChange: fn(String) -> Void, event: String = "*")
  fn clientSubscribeTable(el: Element, client: Client, table: String, onChange: fn(String) -> Void, event: String = "*")

  // Storage — singleton & isolated Client handle
  fn publicUrl(bucket: String, path: String) -> String
  async fn removeFile(bucket: String, path: String) -> String?
  fn clientPublicUrl(client: Client, bucket: String, path: String) -> String
  async fn clientRemoveFile(client: Client, bucket: String, path: String) -> String?
}
