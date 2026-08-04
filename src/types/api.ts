import { ApiErrorCode } from '../constants/enum';

export type ApiError = {
  errorCode: ApiErrorCode
  production: string
  action: string
  message: string
}

export type ErrorRecord = ApiError & {
  id: string
  createdAt: string
}
