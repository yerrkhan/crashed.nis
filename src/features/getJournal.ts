import { CityAbbr } from '@/shared/constants/cities'
import proxy from '@/shared/nis-proxy'
import { GET_JOURNAL } from '@/shared/constants/endpoints'
import { decode } from '@/lib/token/jwt'
import { Journal, Userinfo } from '@/shared/types'
import { v4 } from 'uuid'

export const getJournal = async (
  token: string,
  city: CityAbbr,
): Promise<Journal> => {
  const { UserInfo: stringifiedUserInfo } = await decode<{ UserInfo: string }>(
    token,
  )
  const { PersonGid: studentId } = JSON.parse(stringifiedUserInfo) as Userinfo

  const response = await proxy.request<unknown>({
    method: 'POST',
    url: GET_JOURNAL(city),
    headers: {
      Authorization: `Bearer ${token}`,
    },
    data: {
      action: 'Api/GetSubjectsAndPeriods',
      operationId: v4(),
      studentId,
    },
  })

  const body = response.data
  const journal = Array.isArray(body)
    ? body
    : body && typeof body === 'object'
      ? ((body as Record<string, unknown>).data ??
        (body as Record<string, unknown>).result)
      : null

  if (
    !Array.isArray(journal) ||
    !journal.every(
      (quarter: unknown) =>
        quarter !== null &&
        typeof quarter === 'object' &&
        [1, 2, 3, 4].includes((quarter as Journal[number]).number) &&
        Array.isArray((quarter as Journal[number]).subjects) &&
        (quarter as Journal[number]).subjects.every(
          (subject) =>
            typeof subject?.id === 'string' &&
            typeof subject?.name?.ru === 'string' &&
            typeof subject?.currScore === 'number',
        ),
    )
  ) {
    console.warn('NIS journal response has an unexpected shape', {
      type: typeof body,
      isArray: Array.isArray(body),
      keys:
        body && typeof body === 'object'
          ? Object.keys(body).slice(0, 5)
          : undefined,
    })
    throw new Error('NIS journal response is incomplete')
  }

  return journal as Journal
}
