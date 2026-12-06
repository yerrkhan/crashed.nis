import { Hono } from 'hono'
import { getCookie } from 'hono/cookie'
import { HTTPException } from 'hono/http-exception'
import { refreshToken } from '@/features/refreshToken'
import { generate } from '@/lib/token/issuer'
import { unsealSessionCookie } from '@/lib/token/session-cookie'

const app = new Hono()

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
    throw new HTTPException(400, {
      res: Response.json(
        {
          message: 'Bad request',
          cause: 'Refresh token is either invalid or expired',
        },
        {
          status: 400,
        },
      ),
    })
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
    throw new HTTPException(500, {
      res: Response.json(
        {
          message: 'Internal server error',
        },
        {
          status: 500,
        },
      ),
    })
  }
})

export default app
