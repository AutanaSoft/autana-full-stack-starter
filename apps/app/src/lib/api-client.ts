import axios from 'axios'
import { toApiError } from '@/lib/api-error'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  // The API is another origin: without this, the browser does not send the session cookie and protected routes
  // answer 401.
  withCredentials: true,
})

apiClient.interceptors.response.use(undefined, (error: unknown) => Promise.reject(toApiError(error)))
