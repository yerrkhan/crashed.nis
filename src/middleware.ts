import { NextRequest, NextResponse } from 'next/server'

const SESSION_COOKIES = ['Access', 'Refresh'] as const

export function middleware(request: NextRequest) {
  const legacyCookies = SESSION_COOKIES.filter((name) =>
    request.cookies.get(name)?.value.includes('::'),
  )

  if (legacyCookies.length === 0) return NextResponse.next()

  const response =
    request.nextUrl.pathname === '/'
      ? NextResponse.redirect(new URL('/login', request.url))
      : NextResponse.next()

  for (const name of legacyCookies) {
    response.cookies.set(name, '', {
      path: '/',
      maxAge: 0,
      expires: new Date(0),
      secure: true,
      httpOnly: true,
      sameSite: 'lax',
    })
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
