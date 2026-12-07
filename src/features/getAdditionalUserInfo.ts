import proxy from '@/shared/nis-proxy'
import { USER_INFO } from '@/shared/constants/endpoints'
import { v4 } from 'uuid'
import { type AdditionalUserInfo } from '@/shared/types'

export const getAdditionalUserInfo = async (
  token: string,
): Promise<AdditionalUserInfo> => {
  const response = await proxy.request<AdditionalUserInfo>({
    url: USER_INFO,
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    data: {
      applicationType: 'ContingentAPI',
      action: 'Api/AdditionalUserInfo',
      operationId: v4(),
    },
  })

  const info = response.data
  if (typeof info?.data?.School?.Gid !== 'string') {
    throw new Error('NIS profile response is incomplete')
  }

  return info
}
