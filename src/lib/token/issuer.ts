import { ReadonlyRequestCookies } from 'next/dist/server/web/spec-extension/adapters/request-cookies'
import { CityAbbr } from '@/shared/constants/cities'
import { decode } from '@/lib/token/jwt'
import { sealSessionCookie } from '@/lib/token/session-cookie'

const issue = async (
  accessToken: string,
  refreshToken: string,
  cookies: ReadonlyRequestCookies,
  city: CityAbbr,
) => {
  const { access, refresh, refreshExpiration, accessExpiration } =
    await generate(accessToken, refreshToken, city)

  cookies.set('Access', `${access}`, {
    maxAge: 60 * 60,
    path: '/',
    sameSite: 'lax',
    expires: new Date(accessExpiration * 1000),
    secure: true,
    httpOnly: true,
  })

  cookies.set('Refresh', `${refresh}`, {
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
    sameSite: 'lax',
    expires: new Date(refreshExpiration * 1000),
    secure: true,
    httpOnly: true,
  })
}

export const generate = async (
  accessToken: string,
  refreshToken: string,
  city: CityAbbr,
) => {
  const [{ exp: accessTokenExpiration }, { exp: refreshTokenExpiration }] =
    await Promise.all([
      decode<{ exp: number }>(accessToken),
      decode<{ exp: number }>(refreshToken),
    ])

  if (
    !Number.isFinite(accessTokenExpiration) ||
    !Number.isFinite(refreshTokenExpiration)
  ) {
    throw new Error('NIS token expiration is invalid')
  }

  return {
    access: sealSessionCookie({ token: accessToken, city }),
    accessExpiration: accessTokenExpiration,
    refresh: sealSessionCookie({ token: refreshToken }),
    refreshExpiration: refreshTokenExpiration,
  }
}

export default issue
