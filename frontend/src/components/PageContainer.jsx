import { cn } from '@/utils/helpers'

export function PageContainer({ className, ...props }) {
  return <div className={cn('mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8', className)} {...props} />
}
