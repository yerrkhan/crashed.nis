import 'server-only'
import axios from 'axios'
import https from 'node:https'
import { rootCertificates } from 'node:tls'
import { NIS_INTERMEDIATE_CA } from '@/shared/nis-intermediate-ca'

// NIS currently omits this intermediate certificate from its TLS response.
const nisHttpsAgent = new https.Agent({
  ca: [...rootCertificates, NIS_INTERMEDIATE_CA],
  rejectUnauthorized: true,
})

const proxy = axios.create({
  httpsAgent: nisHttpsAgent,
  proxy: false,
  timeout: 30000,
  maxRedirects: 0,
})

proxy.interceptors.request.use((config) => {
  config.headers['user-agent'] = 'Dart/3.1 (dart:io)'
  config.headers.cookie = 'Culture=ru-RU;'
  return config
})

proxy.interceptors.response.use((response) => {
  // Some NIS endpoints return JSON encoded as a string inside JSON.
  for (let depth = 0; depth < 2 && typeof response.data === 'string'; depth++) {
    try {
      response.data = JSON.parse(response.data) as unknown
    } catch {
      break
    }
  }
  return response
})

export default proxy
