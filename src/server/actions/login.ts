'use server'

import proxy from '@/shared/nis-proxy'
import { LOGIN } from '@/shared/constants/endpoints'
import { v4 } from 'uuid'
import { LoginHttpResponse } from '@/shared/types'
import { getAdditionalUserInfo } from '@/features/getAdditionalUserInfo'
import { getCityByJceUrl } from '@/lib/utils'
import issue from '@/lib/token/issuer'
import { cookies } from 'next/headers'
import { isAxiosError } from 'axios'

type LoginActionType = {
  errors?: {
    iin?: string
    password?: string
  }
  success: boolean
}

export const login = async (
  iin: string,
  password: string,
): Promise<LoginActionType> => {
  if (
    typeof iin !== 'string' ||
    !/^\d{12}$/.test(iin) ||
    typeof password !== 'string' ||
    password.length < 6 ||
    password.length > 256
  ) {
    return { errors: { password: 'Проверьте ИИН и пароль' }, success: false }
  }

  let stage = 'authentication'
  try {
    const { accessToken, refreshToken, applications } = await proxy
      .request<LoginHttpResponse>({
        method: 'post',
        url: LOGIN,
        data: {
          action: 'v1/Users/Authenticate',
          operationId: v4(),
          username: iin,
          password,
          deviceInfo: 'SM-G950F',
        },
      })
      .then((res) => res.data)

    stage = 'school profile'
    const {
      data: {
        School: { Gid: schoolId },
      },
    } = await getAdditionalUserInfo(accessToken)

    const schoolOrganization = applications.find((application) => {
      return (
        application.organizationGid === schoolId && application.type === 52 // JCE endpoint
      )
    })

    if (!schoolOrganization)
      return {
        errors: {
          iin: 'Вы найдены в базе, но не зачислены ни в один из филиалов НИШ. Вероятно, вы используете аккаунт родителя',
        },
        success: false,
      }

    stage = 'school address'
    const city = getCityByJceUrl(schoolOrganization.url)

    stage = 'session cookie'
    await issue(accessToken, refreshToken, await cookies(), city)

    return {
      success: true,
    }
  } catch (e) {
    if (
      stage === 'authentication' &&
      isAxiosError(e) &&
      [400, 401].includes(e.response?.status ?? 0)
    ) {
      return { errors: { password: 'Неверный пароль или ИИН' }, success: false }
    }

    console.error('Login failed', {
      stage,
      code: isAxiosError(e) ? e.code : undefined,
      status: isAxiosError(e) ? e.response?.status : undefined,
      kind: e instanceof Error ? e.name : 'unknown',
    })
    return {
      errors: {
        password:
          stage === 'session cookie'
            ? 'Не удалось сохранить вход. Попробуйте позже'
            : 'Не удалось связаться с НИШ. Попробуйте позже',
      },
      success: false,
    }
  }
}
