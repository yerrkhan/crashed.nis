import { del } from 'idb-keyval'

export const clearStoredGrades = () => del('query:root')
