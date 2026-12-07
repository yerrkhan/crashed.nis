import axios, { type InternalAxiosRequestConfig } from 'axios'

export const http = axios.create({
  withCredentials: true,
})

let refreshPromise: Promise<void> | null = null

const refreshSession = () => {
  if (!refreshPromise) {
    const pending = axios
      .post('/api/auth/refresh', undefined, { withCredentials: true })
      .then(() => undefined)
    refreshPromise = pending

    void pending.then(
      () => {
        // Requests that were already in flight must reuse the new session.
        setTimeout(() => {
          if (refreshPromise === pending) refreshPromise = null
        }, 2000)
      },
      () => {
        if (refreshPromise === pending) refreshPromise = null
      },
    )
  }

  return refreshPromise
}

http.interceptors.response.use(
  (res) => {
    return res
  },
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) return Promise.reject(error)
    const originalConfig = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined

    if (
      error.response?.status === 401 &&
      originalConfig &&
      !originalConfig._retry
    ) {
      originalConfig._retry = true

      try {
        await refreshSession()
        return http(originalConfig)
      } catch (refreshError) {
        if (
          axios.isAxiosError(refreshError) &&
          [400, 401].includes(refreshError.response?.status ?? 0)
        ) {
          throw new Error('UNAUTHORIZED')
        }
        throw new Error('SESSION_REFRESH_UNAVAILABLE')
      }
    }

    return Promise.reject(error)
  },
)
