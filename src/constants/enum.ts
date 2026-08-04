export const ApiErrorCode = {
  Throttling: 'Throttling.User',
  ECONNABORTED: 'ECONNABORTED',
  InternalServer: 'InternalServerErrorProblem'
} as const

export type ApiErrorCode = (typeof ApiErrorCode)[keyof typeof ApiErrorCode]
