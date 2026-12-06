import axios, { type InternalAxiosRequestConfig } from 'axios'

const proxy = axios.create({
  timeout: 30000,
  maxRedirects: 0,
})

proxy.interceptors.request.use((config) => {
  config.headers['user-agent'] = 'Dart/3.1 (dart:io)'
  config.headers.cookie = 'Culture=ru-RU;'
  return config
})

export const http = axios.create({
  withCredentials: true,
})

let refreshPromise: Promise<void> | null = null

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

      if (!refreshPromise) {
        refreshPromise = axios
          .post('/api/auth/refresh', undefined, { withCredentials: true })
          .then(() => undefined)
          .finally(() => {
            refreshPromise = null
          })
      }

      try {
        await refreshPromise
        return http(originalConfig)
      } catch {
        throw new Error('UNAUTHORIZED')
      }
    }

    return Promise.reject(error)
  },
)

export default proxy
