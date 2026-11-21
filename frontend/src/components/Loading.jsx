import { Skeleton } from '@/components/ui/skeleton'
import { PageContainer } from '@/components/PageContainer'

// Tela de "carregando" de página inteira
export function Loading() {
  return (
    <PageContainer aria-busy="true" aria-label="Carregando">
      <Skeleton className="mb-3 h-9 w-56" />
      <Skeleton className="mb-8 h-4 w-80 max-w-full" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="aspect-[2/3] w-full" />
        ))}
      </div>
    </PageContainer>
  )
}
