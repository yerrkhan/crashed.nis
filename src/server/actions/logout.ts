'use server'

import { cookies } from 'next/headers'

export const logout = async () => {
  const cookieStore = await cookies()
  cookieStore.set('Access', '', {
    maxAge: 0,
    expires: new Date(0),
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
  })

  cookieStore.set('Refresh', '', {
    maxAge: 0,
    expires: new Date(0),
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
  })
}
