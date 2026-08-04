import { useMemo, useState } from 'react'
import { toast, Toaster } from 'sonner'
import { ErrorDetailDrawer } from './components/ErrorDetailDrawer'
import type { ErrorRecord, ApiError } from './types/api'
import  { ApiErrorCode } from './constants/enum';


const mockErrorSchema = {
  production: 'payment',
  action: 'buyService',
} as const

const MOCK_FAILURE_RATE = 0.85
const MAX_DISPLAYED_ERRORS = 5

function isApiError(value: unknown): value is ApiError {
  if (!value || typeof value !== 'object') {
    return false
  }

  const candidate = value as Partial<ApiError>

  return (
    (candidate.errorCode === ApiErrorCode.ECONNABORTED || candidate.errorCode === ApiErrorCode.Throttling) &&
    typeof candidate.production === 'string' &&
    typeof candidate.action === 'string' &&
    typeof candidate.message === 'string'
  )
}

type MockResult = 'success' | 'timeout' | 'rateLimit'

function mockRequest(result: MockResult): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (result === 'success') {
        resolve()
        return
      }

      const errorCode: ApiErrorCode = result === 'rateLimit' ? ApiErrorCode.Throttling : ApiErrorCode.ECONNABORTED

      reject({
        errorCode,
        ...mockErrorSchema,
        message: errorCode === ApiErrorCode.Throttling ? 'service request timeout' : 'service is 503',
      } satisfies ApiError)
    }, 700)
  })
}

function App() {
  const [isCalling, setIsCalling] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedError, setSelectedError] = useState<ErrorRecord | null>(null)
  const [errorHistory, setErrorHistory] = useState<ErrorRecord[]>([])
  const [highlightedErrorId, setHighlightedErrorId] = useState<string | null>(null)

  const latestErrors = useMemo(() => errorHistory.slice(0, MAX_DISPLAYED_ERRORS), [errorHistory])

  const openErrorDrawer = (error: ErrorRecord) => {
    setSelectedError(error)
    setHighlightedErrorId(error.id)
    setDrawerOpen(true)
  }

  const callService = async (result: MockResult) => {
    setIsCalling(true)

    try {
      await mockRequest(result)
      toast.success('接口调用成功（payment/buyService）',     { duration: 12000, },)
    } catch (error) {
      const payload: ApiError = isApiError(error)
        ? error
        : {
            errorCode: ApiErrorCode.Throttling,
            production: mockErrorSchema.production,
            action: mockErrorSchema.action,
            message: 'unknown error',
          }

      const errorRecord: ErrorRecord = {
        ...payload,
        id: crypto.randomUUID(),
        createdAt: new Date().toLocaleString(),
      }

      setErrorHistory((prev) => [errorRecord, ...prev])

      toast.custom(
        (toastId) => (
          <div
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
            className="group relative flex w-full max-w-sm items-start gap-3 rounded-lg border border-red-200 bg-white p-4 shadow-lg ring-1 ring-red-100 transition-all hover:shadow-xl"
          >
            {/* Error Icon */}
            <div className="flex-shrink-0 rounded-full bg-red-100 p-2">
              <svg
                className="h-5 w-5 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900">
                接口异常
                <span className="ml-1.5 inline-flex items-center rounded bg-red-100 px-1.5 py-0.5 text-xs font-medium text-red-700">
                  {payload.errorCode}
                </span>
              </p>
              <p className="mt-0.5 text-sm text-slate-600">
                {payload.production}/{payload.action}
              </p>
              <p className="mt-1 text-xs text-slate-500 truncate">
                {payload.message}
              </p>
            </div>

            {/* Action Button */}
            <button
              type="button"
              onClick={() => {
                toast.dismiss(toastId)
                openErrorDrawer(errorRecord)
              }}
              className="flex-shrink-0 rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-1"
            >
              查看详情
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={() => toast.dismiss(toastId)}
              className="absolute right-2 top-2 rounded-md p-1 text-slate-400 opacity-0 transition-opacity hover:bg-slate-100 hover:text-slate-600 group-hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-slate-400"
              aria-label="关闭通知"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ),
        { duration: 12000, },
      )
    } finally {
      setIsCalling(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-6 p-6">
      <Toaster  richColors  position="top-center" visibleToasts={9}  closeButton />

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Web 接口错误中心</h1>
        <p className="mt-2 text-sm text-slate-600">
          mock payment/buyService 接口，模拟 Timeout 或 RateLimit，点击 toast 查看详情。
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={isCalling}
            onClick={() => callService('success')}
            className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-green-400"
          >
            Success Toast
          </button>
          <button
            type="button"
            disabled={isCalling}
            onClick={() => callService('timeout')}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-400"
          >
            Error Toast
          </button>
          <button
            type="button"
            disabled={isCalling}
            onClick={() => callService('rateLimit')}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isCalling ? '请求中...' : '模拟调用 buyService (随机)'}
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">最近错误 ({errorHistory.length})</h2>
        {latestErrors.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">暂无错误记录</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {latestErrors.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="w-full rounded-md border border-slate-200 p-3 text-left transition hover:bg-slate-50"
                  onClick={() => openErrorDrawer(item)}
                >
                  <p className="font-medium text-slate-800">
                    {item.errorCode} · {item.production}/{item.action}
                  </p>
                  <p className="text-slate-500">{item.message}</p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ErrorDetailDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        errorHistory={errorHistory}
        selectedError={selectedError}
        onSelectError={setSelectedError}
        highlightedErrorId={highlightedErrorId}
      />
    </main>
  )
}

export default App
