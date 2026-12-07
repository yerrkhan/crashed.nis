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

export default proxy
