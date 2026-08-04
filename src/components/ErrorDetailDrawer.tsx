import React, { useEffect, useRef } from 'react'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from './ui/drawer'
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs'
import type { ErrorRecord } from '../types/api'

type TabId = 'errorList' | 'errorDetail'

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

type ErrorDetailDrawerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  errorHistory: ErrorRecord[]
  selectedError: ErrorRecord | null
  onSelectError: (error: ErrorRecord) => void
  highlightedErrorId: string | null
}

export function ErrorDetailDrawer({
  open,
  onOpenChange,
  errorHistory,
  selectedError,
  onSelectError,
  highlightedErrorId,
}: ErrorDetailDrawerProps) {
  const [activeTab, setActiveTab] = React.useState<TabId>('errorList')
  const errorItemRefs = useRef<Map<string, HTMLButtonElement>>(new Map())

  // Sync selected error with tab state
  const handleSelectError = (error: ErrorRecord) => {
    onSelectError(error)
    setActiveTab('errorDetail')
  }

  // Close detail tab when no error selected
  const handleCloseDetail = () => {
    setActiveTab('errorList')
  }

  // Scroll to highlighted error when list tab is shown
  useEffect(() => {
    if (activeTab === 'errorList' && highlightedErrorId) {
      const el = errorItemRefs.current.get(highlightedErrorId)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [activeTab, highlightedErrorId])

  // Reset to list tab when drawer opens
  useEffect(() => {
    if (open) {
      setActiveTab('errorList')
    }
  }, [open])

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="right">
      <DrawerContent className="inset-y-0 right-0 mt-0 h-full w-full max-w-md rounded-l-xl rounded-r-none border-l border-slate-200 bg-white">
        <DrawerHeader>
          <DrawerTitle>错误中心</DrawerTitle>
          <DrawerDescription>查看错误列表或详情</DrawerDescription>
        </DrawerHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabId)} className="flex flex-1 flex-col">
          <TabsList className="mx-4 bg-transparent p-0">
            <TabsTrigger value="errorList">错误列表</TabsTrigger>
            {selectedError && (
              <>
                <div className="mx-1 h-4 w-px bg-slate-200" />
                <TabsTrigger value="errorDetail" className="group flex items-center gap-1 pr-1">
                  <span>{selectedError.production}/{selectedError.action}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleCloseDetail()
                    }}
                    className="ml-1 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 6 6 18" /><path d="m6 6 12 12" />
                    </svg>
                  </button>
                </TabsTrigger>
              </>
            )}
          </TabsList>

          <TabsContent value="errorList" className="flex-1 overflow-y-auto px-4 py-4">
            <div className="space-y-2">
              {errorHistory.length === 0 ? (
                <p className="text-sm text-slate-500">暂无错误记录</p>
              ) : (
                errorHistory.map((item) => (
                  <button
                    key={item.id}
                    ref={(el) => {
                      if (el) errorItemRefs.current.set(item.id, el)
                    }}
                    type="button"
                    onClick={() => handleSelectError(item)}
                    className={`w-full rounded-md border p-3 text-left transition ${
                      highlightedErrorId === item.id
                        ? 'border-blue-400 bg-blue-50 ring-2 ring-blue-200'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <p className="font-medium text-slate-800">
                      {item.errorCode} · {item.production}/{item.action}
                    </p>
                    <p className="text-slate-500">{item.message}</p>
                  </button>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="errorDetail" className="flex-1 overflow-y-auto px-4 py-4">
            <div className="space-y-3 text-sm">
              <Field label="errorCode" value={selectedError?.errorCode} />
              <Field label="production" value={selectedError?.production} />
              <Field label="action" value={selectedError?.action} />
              <Field label="message" value={selectedError?.message} />
              <Field label="createdAt" value={selectedError?.createdAt} />
            </div>
          </TabsContent>
        </Tabs>
      </DrawerContent>
    </Drawer>
  )
}
