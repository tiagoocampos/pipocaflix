import { cn } from '@/utils/helpers'

export function MediaGrid({ className, ...props }) {
  return (
    <div
      className={cn('grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6', className)}
      {...props}
    />
  )
}
