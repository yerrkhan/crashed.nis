import { redirect } from 'next/navigation'
import { hasSession } from '@/lib/token/has-session'

const Page = async () => {
  if (await hasSession()) redirect('/dash')
  else redirect('/login')
}

export default Page
