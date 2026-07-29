import { useMemo, useState } from 'react'
import { toast, Toaster } from 'sonner'

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from './components/ui/drawer'

type ApiErrorCode = 'Timeout' | 'RateLimit'

type ApiError = {
  errorCode: ApiErrorCode
  production: string
  action: string
  message: string
}

type ErrorRecord = ApiError & {
  id: string
  createdAt: string
}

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
    (candidate.errorCode === 'Timeout' || candidate.errorCode === 'RateLimit') &&
    typeof candidate.production === 'string' &&
    typeof candidate.action === 'string' &&
    typeof candidate.message === 'string'
  )
}

function mockRequest(): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const shouldFail = Math.random() < MOCK_FAILURE_RATE

      if (!shouldFail) {
        resolve()
        return
      }

      const errorCode: ApiErrorCode = Math.random() < 0.5 ? 'Timeout' : 'RateLimit'

      reject({
        errorCode,
        ...mockErrorSchema,
        message: errorCode === 'Timeout' ? 'service request timeout' : 'service is 503',
      } satisfies ApiError)
    }, 700)
  })
}

function App() {
  const [isCalling, setIsCalling] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedError, setSelectedError] = useState<ErrorRecord | null>(null)
  const [errorHistory, setErrorHistory] = useState<ErrorRecord[]>([])

  const latestErrors = useMemo(() => errorHistory.slice(0, MAX_DISPLAYED_ERRORS), [errorHistory])

  const openErrorDrawer = (error: ErrorRecord) => {
    setSelectedError(error)
    setDrawerOpen(true)
  }

  const callService = async () => {
    setIsCalling(true)

    try {
      await mockRequest()
      toast.success('接口调用成功（payment/buyService）')
    } catch (error) {
      const payload: ApiError = isApiError(error)
        ? error
        : {
            errorCode: 'Timeout',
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
          <button
            type="button"
            className="w-full rounded-md border border-red-200 bg-white p-3 text-left shadow-sm transition hover:bg-red-50"
            onClick={() => {
              toast.dismiss(toastId)
              openErrorDrawer(errorRecord)
            }}
          >
            <p className="text-sm font-semibold text-red-600">接口异常：{payload.errorCode}</p>
            <p className="mt-1 text-sm text-slate-700">
              {payload.production}/{payload.action}
            </p>
            <p className="mt-1 text-xs text-slate-500">{payload.message}（点击查看详情）</p>
          </button>
        ),
        { duration: 12000 },
      )
    } finally {
      setIsCalling(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-6 p-6">
      <Toaster richColors position="top-right" />

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Web 接口错误中心</h1>
        <p className="mt-2 text-sm text-slate-600">
          mock payment/buyService 接口，模拟 Timeout 或 RateLimit，点击 toast 查看详情。
        </p>

        <button
          type="button"
          disabled={isCalling}
          onClick={callService}
          className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {isCalling ? '请求中...' : '模拟调用 buyService'}
        </button>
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

      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} direction="right">
        <DrawerContent className="inset-y-0 right-0 mt-0 h-full w-full max-w-md rounded-l-xl rounded-r-none border-l border-slate-200 bg-white">
          <DrawerHeader>
            <DrawerTitle>错误详情</DrawerTitle>
            <DrawerDescription>用于排查 Timeout / RateLimit 问题</DrawerDescription>
          </DrawerHeader>

          <div className="space-y-3 px-4 py-2 text-sm">
            <Field label="errorCode" value={selectedError?.errorCode} />
            <Field label="production" value={selectedError?.production} />
            <Field label="action" value={selectedError?.action} />
            <Field label="message" value={selectedError?.message} />
            <Field label="createdAt" value={selectedError?.createdAt} />
          </div>
        </DrawerContent>
      </Drawer>
    </main>
  )
}

type FieldProps = {
  label: string
  value?: string
}

function Field({ label, value }: FieldProps) {
  return (
    <div className="rounded-md border border-slate-200 p-3">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 font-medium break-words text-slate-900">{value ?? '-'}</p>
    </div>
  )
}

export default App
