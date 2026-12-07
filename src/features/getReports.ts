import { decode } from '@/lib/token/jwt'
import { ReportCard, Userinfo } from '@/shared/types'
import proxy from '@/shared/nis-proxy'
import { REPORT_CARD } from '@/shared/constants/endpoints'
import { v4 } from 'uuid'

export const getReports = async (token: string): Promise<ReportCard> => {
  const { UserInfo: stringifiedUserInfo } = await decode<{ UserInfo: string }>(
    token,
  )
  const { PersonGid: studentId } = JSON.parse(stringifiedUserInfo) as Userinfo

  const response = await proxy.request<unknown>({
    method: 'POST',
    url: REPORT_CARD,
    headers: {
      Authorization: `Bearer ${token}`,
    },
    data: {
      action: 'v1/ReportCard/GetAllReportCardsAsync',
      operationId: v4(),
      studentId,
    },
  })

  const body = response.data
  const reports = Array.isArray(body)
    ? body
    : body && typeof body === 'object'
      ? ((body as Record<string, unknown>).data ??
        (body as Record<string, unknown>).result)
      : null

  if (
    !Array.isArray(reports) ||
    !reports.every(
      (report: unknown) =>
        report !== null &&
        typeof report === 'object' &&
        Array.isArray((report as ReportCard[number]).reportCard) &&
        typeof (report as ReportCard[number]).schoolYear?.name?.ru === 'string',
    )
  ) {
    throw new Error('NIS report card response is incomplete')
  }

  return reports as ReportCard
}
