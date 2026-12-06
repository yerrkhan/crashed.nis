import { CityAbbr } from '@/shared/constants/cities'
import { decode } from '@/lib/token/jwt'
import { unsealSessionCookie } from '@/lib/token/session-cookie'
import { isCityAbbr } from '@/shared/constants/cities'

export type Session = {
  accessToken: string
  refreshToken?: string
  city: CityAbbr
}

export const resolveSession = async (
  token?: string,
): Promise<Session | null> => {
  const payload = unsealSessionCookie(token)
  if (!payload || typeof payload !== 'object') return null

  const { token: accessToken, city } = payload as Record<string, unknown>
  if (typeof accessToken !== 'string' || !isCityAbbr(city)) return null

  try {
    const claims = await decode<{ exp: number }>(accessToken)

    if (!Number.isFinite(claims.exp) || Date.now() >= claims.exp * 1000) {
      return null
    }

    return {
      accessToken,
      city,
    }
  } catch (e) {
    return null
  }
}
