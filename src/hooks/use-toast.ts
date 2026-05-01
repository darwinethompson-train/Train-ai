'use client'

import { useState, useCallback } from 'react'
import type { Toast, ToastType } from '@/components/ui/toast'

let toastQueue: Toast[] = []
let listeners: ((toasts: Toast[]) => void)[] = []

function notify() {
  listeners.forEach((l) => l([...toastQueue]))
}

export function toast(title: string, options?: { description?: string; type?: ToastType }) {
  const id = Math.random().toString(36).slice(2)
  toastQueue = [...toastQueue, { id, title, ...options }]
  notify()
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([...toastQueue])

  useState(() => {
    const listener = (updated: Toast[]) => setToasts(updated)
    listeners.push(listener)
    return () => {
      listeners = listeners.filter((l) => l !== listener)
    }
  })

  const dismiss = useCallback((id: string) => {
    toastQueue = toastQueue.filter((t) => t.id !== id)
    notify()
  }, [])

  return { toasts, dismiss, toast }
}
