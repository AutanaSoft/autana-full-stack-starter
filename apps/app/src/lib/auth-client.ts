import { createAuthClient } from 'better-auth/client'
import { usernameClient } from 'better-auth/client/plugins'

// VITE_API_URL already includes the API base path, and Better Auth is mounted under it at /auth. A base URL with a
// path is used as is, so the client's default basePath (/api/auth) does not apply.
export const authClient = createAuthClient({
  baseURL: `${import.meta.env.VITE_API_URL}/auth`,
  plugins: [usernameClient()],
})

export type Session = typeof authClient.$Infer.Session
