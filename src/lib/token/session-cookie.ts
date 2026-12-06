import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { brotliCompressSync, brotliDecompressSync } from 'node:zlib'

const VERSION = 1
const IV_LENGTH = 12
const TAG_LENGTH = 16
const MAX_COOKIE_LENGTH = 3800
const MAX_PAYLOAD_LENGTH = 64 * 1024

const sessionKey = () => {
  const secret = process.env.SESSION_SECRET
  if (!secret || !/^[a-f\d]{64}$/i.test(secret)) {
    throw new Error('SESSION_SECRET must be a 32-byte hex value')
  }
  return Buffer.from(secret, 'hex')
}

export const sealSessionCookie = (payload: object) => {
  const iv = randomBytes(IV_LENGTH)
  const cipher = createCipheriv('aes-256-gcm', sessionKey(), iv)
  const compressed = brotliCompressSync(Buffer.from(JSON.stringify(payload)))
  const ciphertext = Buffer.concat([
    cipher.update(compressed),
    cipher.final(),
  ])
  const sealed = Buffer.concat([
    Buffer.from([VERSION]),
    iv,
    cipher.getAuthTag(),
    ciphertext,
  ]).toString('base64url')

  if (sealed.length > MAX_COOKIE_LENGTH) {
    throw new Error('Session cookie is too large')
  }

  return sealed
}

export const unsealSessionCookie = (cookie: string | undefined): unknown => {
  if (!cookie || cookie.length > MAX_COOKIE_LENGTH) return null

  try {
    const sealed = Buffer.from(cookie, 'base64url')
    if (
      sealed.length <= 1 + IV_LENGTH + TAG_LENGTH ||
      sealed[0] !== VERSION
    ) {
      return null
    }

    const iv = sealed.subarray(1, 1 + IV_LENGTH)
    const tag = sealed.subarray(1 + IV_LENGTH, 1 + IV_LENGTH + TAG_LENGTH)
    const ciphertext = sealed.subarray(1 + IV_LENGTH + TAG_LENGTH)
    const decipher = createDecipheriv('aes-256-gcm', sessionKey(), iv)
    decipher.setAuthTag(tag)
    const compressed = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ])
    const plaintext = brotliDecompressSync(compressed, {
      maxOutputLength: MAX_PAYLOAD_LENGTH,
    })
    return JSON.parse(plaintext.toString()) as unknown
  } catch {
    return null
  }
}
