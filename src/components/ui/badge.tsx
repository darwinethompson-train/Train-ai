import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-volt-500/10 text-volt-400 border-volt-500/20',
        secondary: 'border-charcoal-700 bg-charcoal-800 text-muted-foreground',
        destructive: 'border-transparent bg-red-500/10 text-red-400 border-red-500/20',
        outline: 'border-charcoal-700 text-foreground',
        success: 'border-transparent bg-volt-500/10 text-volt-400 border-volt-500/20',
        warning: 'border-transparent bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
        info: 'border-transparent bg-blue-500/10 text-blue-400 border-blue-500/20',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
