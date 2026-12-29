// funstd/supabase — Typed Supabase Auth, Database, Realtime & Storage for .fun.
//
// Zero import-time side effects: call `supabase.init(url, anonKey)` once
// (e.g. inside `mount { ... }`), then call any `async fn` directly without
// `async`/`await` (auto-awaited by .fun). Realtime and auth listeners are
// `mount` actions that automatically clean up on unmount.

pub model User {
  id: String
  email: String
  name: String
  username: String
  avatarUrl: String
  provider: String
  createdAt: String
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
  // Client setup
  fn init(url: String, anonKey: String)
  fn isConfigured() -> Bool
  fn currentOrigin() -> String

  // Auth (auto-awaited)
  async fn getUser() -> User?
  async fn signUp(email: String, password: String) -> AuthResult
  async fn signIn(email: String, password: String) -> AuthResult
  async fn signInWithOtp(email: String) -> String?
  async fn signInWithOAuth(provider: String, redirectTo: String = "") -> String?
  async fn finishOAuthCallback() -> AuthResult
  async fn signOut() -> String?
  fn onAuthChange(el: Element, cb: fn(User?) -> Void)

  // Database (PostgREST, auto-awaited)
  async fn selectJson(table: String, opts: QueryOptions = {}) -> DbResult
  async fn insertJson(table: String, rowJson: String) -> DbResult
  async fn updateJson(table: String, id: String, patchJson: String, idColumn: String = "id") -> DbResult
  async fn upsertJson(table: String, rowJson: String) -> DbResult
  async fn remove(table: String, id: String, idColumn: String = "id") -> String?
  async fn rpcJson(fnName: String, paramsJson: String = "") -> DbResult

  // Realtime (mount action — auto-unsubscribes on unmount)
  fn subscribeTable(el: Element, table: String, onChange: fn(String) -> Void, event: String = "*")

  // Storage
  fn publicUrl(bucket: String, path: String) -> String
  async fn removeFile(bucket: String, path: String) -> String?
}
