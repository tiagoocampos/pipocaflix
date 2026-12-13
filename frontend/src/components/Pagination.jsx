import { Button } from '@/components/ui/button'

// Calcula quais números mostrar: até 5, com a página atual no meio
function getPagesToShow(page, totalPages) {
  let start = page - 2
  let end = page + 2

  if (start < 1) {
    start = 1
    end = Math.min(5, totalPages)
  }
  if (end > totalPages) {
    end = totalPages
    start = Math.max(1, totalPages - 4)
  }

  const pages = []
  for (let number = start; number <= end; number++) {
    pages.push(number)
  }
  return pages
}

// Botões de página: [Anterior] [1] [2] [3] [4] [5] [Próxima]
export function Pagination({ page, totalPages, onPageChange, loading }) {
  if (totalPages <= 1) return null

  const pages = getPagesToShow(page, totalPages)

  return (
    <nav aria-label="Paginação" className="mt-8 flex flex-wrap justify-center gap-2">
      <Button variant="outline" className="h-11" disabled={page === 1 || loading} onClick={() => onPageChange(1)}>
        Primeira
      </Button>
      <Button variant="outline" className="h-11" disabled={page === 1 || loading} onClick={() => onPageChange(page - 1)}>
        Anterior
      </Button>

      {pages.map((number) => (
        <Button
          key={number}
          variant={number === page ? 'default' : 'outline'}
          className="h-11 min-w-11"
          aria-current={number === page ? 'page' : undefined}
          disabled={loading}
          onClick={() => onPageChange(number)}
        >
          {number}
        </Button>
      ))}

      <Button variant="outline" className="h-11" disabled={page === totalPages || loading} onClick={() => onPageChange(page + 1)}>
        Próxima
      </Button>
      <Button variant="outline" className="h-11" disabled={page === totalPages || loading} onClick={() => onPageChange(totalPages)}>
        Última
      </Button>
    </nav>
  )
}
