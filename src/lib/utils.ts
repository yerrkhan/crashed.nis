import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { type CityAbbr, type CityFullName } from '@/shared/constants/cities'
import { isCityAbbr } from '@/shared/constants/cities'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
export const getCityByJceUrl = (url: string): CityAbbr => {
  const parsed = new URL(url)
  const city = /^sms\.([a-z]+)\.nis\.edu\.kz$/.exec(parsed.hostname)?.[1]
  // This address is only used to identify the school; requests use our HTTPS endpoint.
  if (
    !['https:', 'http:'].includes(parsed.protocol) ||
    parsed.port ||
    !isCityAbbr(city)
  ) {
    throw new Error('Invalid NIS school service address')
  }
  return city
}

export const getCityByScheduleUrl = (url: string): CityFullName => {
  // Schedule URL always starts with https://schedule.micros.nis.edu.kz/(city)/...
  // this method will return the city (NIS filial) full name (like Uralsk, Astana_FMSH, Pavlodar, etc.)

  return url.split('/')[3]!
}
