import 'server-only'
import { cookies } from 'next/headers'
import { decode } from '@/lib/token/jwt'
import { resolveSession } from '@/lib/token/resolver'
import { unsealSessionCookie } from '@/lib/token/session-cookie'

export const hasSession = async () => {
  const cookieStore = await cookies()
  if (await resolveSession(cookieStore.get('Access')?.value)) return true

  const payload = unsealSessionCookie(cookieStore.get('Refresh')?.value)
  if (!payload || typeof payload !== 'object') return false

  const token = (payload as Record<string, unknown>).token
  if (typeof token !== 'string') return false

  try {
    const claims = await decode<{ exp: number }>(token)
    return Number.isFinite(claims.exp) && claims.exp * 1000 > Date.now()
  } catch {
    return false
  }
}
