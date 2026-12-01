import axios from 'axios'
import { toApiError } from '@/lib/api-error'

export const apiClient = axios.create({
  baseURL: import.meta.env.PUBLIC_API_URL,
  // The API is another origin: without this, the browser does not send the session cookie from an island.
  withCredentials: true,
})

apiClient.interceptors.response.use(undefined, (error: unknown) => Promise.reject(toApiError(error)))
