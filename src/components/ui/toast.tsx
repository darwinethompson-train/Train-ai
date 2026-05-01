'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

export type ToastType = 'default' | 'success' | 'error' | 'warning'

export interface Toast {
  id: string
  title: string
  description?: string
  type?: ToastType
}

interface ToastItemProps {
  toast: Toast
  onDismiss: (id: string) => void
}

export function ToastItem({ toast, onDismiss }: ToastItemProps) {
  React.useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 4000)
    return () => clearTimeout(timer)
  }, [toast.id, onDismiss])

  const typeStyles: Record<ToastType, string> = {
    default: 'border-charcoal-700',
    success: 'border-green-500/30 bg-green-500/5',
    error: 'border-red-500/30 bg-red-500/5',
    warning: 'border-yellow-500/30 bg-yellow-500/5',
  }

  return (
    <div
      className={cn(
        'flex items-start gap-3 p-4 rounded-xl border bg-charcoal-900/95 backdrop-blur-sm shadow-xl animate-slide-up',
        typeStyles[toast.type ?? 'default']
      )}
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white">{toast.title}</p>
        {toast.description && (
          <p className="text-xs text-gray-400 mt-0.5">{toast.description}</p>
        )}
      </div>
      <button
        onClick={() => onDismiss(toast.id)}
        className="text-gray-500 hover:text-white transition-colors shrink-0"
      >
        ✕
      </button>
    </div>
  )
}
