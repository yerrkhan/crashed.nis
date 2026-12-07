import { Hono } from 'hono'
import { getCookie } from 'hono/cookie'
import { HTTPException } from 'hono/http-exception'
import { refreshToken } from '@/features/refreshToken'
import { generate } from '@/lib/token/issuer'
import { unsealSessionCookie } from '@/lib/token/session-cookie'
import { isAxiosError } from 'axios'

const app = new Hono()

const expiredSessionResponse = () => {
  const headers = new Headers()
  for (const name of ['Access', 'Refresh']) {
    headers.append(
      'Set-Cookie',
      `${name}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; HttpOnly; Secure`,
    )
  }
  return Response.json({ message: 'Session expired' }, { status: 401, headers })
}

app.post('/refresh', async (c) => {
  const origin = c.req.header('Origin')
  const host = c.req.header('Host')
  if (c.req.header('Sec-Fetch-Site') === 'cross-site') {
    throw new HTTPException(403)
  }
  if (origin) {
    try {
      const parsedOrigin = new URL(origin)
      if (
        !host ||
        parsedOrigin.host !== host ||
        (process.env.NODE_ENV === 'production' &&
          parsedOrigin.protocol !== 'https:')
      ) {
        throw new HTTPException(403)
      }
    } catch {
      throw new HTTPException(403)
    }
  }

  const cookie = getCookie(c, 'Refresh')
  const payload = unsealSessionCookie(cookie)
  const token =
    payload && typeof payload === 'object'
      ? (payload as Record<string, unknown>).token
      : null
  if (typeof token !== 'string') {
    return expiredSessionResponse()
  }

  try {
    const {
      accessToken,
      refreshToken: responseRefreshToken,
      city,
    } = await refreshToken(token, 'SM-G950F')

    const { access, accessExpiration, refreshExpiration, refresh } =
      await generate(accessToken, responseRefreshToken, city)

    const headers = new Headers()

    headers.append(
      'Set-Cookie',
      `Access=${access}; Path=/; SameSite=Lax; Expires=${new Date(accessExpiration * 1000).toUTCString()}; HttpOnly; Secure`,
    )
    headers.append(
      'Set-Cookie',
      `Refresh=${refresh}; Path=/; SameSite=Lax; Expires=${new Date(refreshExpiration * 1000).toUTCString()}; HttpOnly; Secure`,
    )

    return c.json(
      {
        expires: new Date(accessExpiration * 1000).getTime(),
      },
      {
        headers,
        status: 201,
      },
    )
  } catch (e) {
    if (isAxiosError(e) && [400, 401, 403].includes(e.response?.status ?? 0)) {
      return expiredSessionResponse()
    }

    console.error('NIS session refresh failed', {
      code: isAxiosError(e) ? e.code : undefined,
      status: isAxiosError(e) ? e.response?.status : undefined,
      kind: e instanceof Error ? e.name : 'unknown',
    })
    return Response.json(
      { message: 'NIS service temporarily unavailable' },
      { status: 503 },
    )
  }
})

export default app
