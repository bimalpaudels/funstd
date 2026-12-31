// funstd/supabase — Typed Supabase Auth, Database, Realtime & Storage for .fun.
//
// Zero import-time side effects. Use either:
// - The convenient browser singleton: `supabase.init(url, anonKey)`, then
//   `supabase.getUser()`, `supabase.select[Note](...)`, etc.
// - Isolated opaque `supabase.Client` handles (for multiple projects or
//   concurrent SSR requests): `let sb = supabase.createClient(url, anonKey)`
//   or `supabase.createServerClient(url, anonKey, cookie("sb-access-token"))`,
//   then `supabase.clientGetUser(sb)`, `supabase.clientSelect[Note](sb, ...)`.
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

  // Database — singleton (PostgREST, auto-awaited, runtime-validated via Result[T])
  async fn select[T](table: String, opts: QueryOptions = {}) -> Result[[T]]
  async fn insert[T](table: String, row: T) -> Result[Void]
  async fn insertReturning[T, R](table: String, row: T) -> Result[R]
  async fn update[T](table: String, id: String, changes: T, idColumn: String = "id") -> Result[Void]
  async fn updateReturning[T, R](table: String, id: String, changes: T, idColumn: String = "id") -> Result[R]
  async fn upsert[T](table: String, row: T) -> Result[Void]
  async fn upsertReturning[T, R](table: String, row: T) -> Result[R]
  async fn remove(table: String, id: String, idColumn: String = "id") -> Result[Void]
  async fn rpc[P, R](fnName: String, params: P) -> Result[R]

  // Database — isolated Client handle (PostgREST, auto-awaited, runtime-validated via Result[T])
  async fn clientSelect[T](client: Client, table: String, opts: QueryOptions = {}) -> Result[[T]]
  async fn clientInsert[T](client: Client, table: String, row: T) -> Result[Void]
  async fn clientInsertReturning[T, R](client: Client, table: String, row: T) -> Result[R]
  async fn clientUpdate[T](client: Client, table: String, id: String, changes: T, idColumn: String = "id") -> Result[Void]
  async fn clientUpdateReturning[T, R](client: Client, table: String, id: String, changes: T, idColumn: String = "id") -> Result[R]
  async fn clientUpsert[T](client: Client, table: String, row: T) -> Result[Void]
  async fn clientUpsertReturning[T, R](client: Client, table: String, row: T) -> Result[R]
  async fn clientRemove(client: Client, table: String, id: String, idColumn: String = "id") -> Result[Void]
  async fn clientRpc[P, R](client: Client, fnName: String, params: P) -> Result[R]

  // Realtime (mount actions — auto-unsubscribe on unmount)
  fn subscribeTable(el: Element, table: String, onChange: fn(String) -> Void, event: String = "*")
  fn clientSubscribeTable(el: Element, client: Client, table: String, onChange: fn(String) -> Void, event: String = "*")

  // Storage — singleton & isolated Client handle
  fn publicUrl(bucket: String, path: String) -> String
  async fn removeFile(bucket: String, path: String) -> String?
  fn clientPublicUrl(client: Client, bucket: String, path: String) -> String
  async fn clientRemoveFile(client: Client, bucket: String, path: String) -> String?
}
