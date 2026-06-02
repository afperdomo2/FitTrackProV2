'use client';

import { Icon } from '@iconify/react';
import { useMemo } from 'react';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

function getPageWindow(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | 'ellipsis')[] = [];

  pages.push(1);

  if (current > 3) pages.push('ellipsis');

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (current < total - 2) pages.push('ellipsis');

  pages.push(total);

  return pages;
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  const pages = useMemo(() => getPageWindow(page, totalPages), [page, totalPages]);

  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Paginación" className="flex items-center justify-end gap-1.5">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="flex items-center justify-center size-8 rounded-lg text-muted-foreground
          hover:text-foreground hover:bg-surface-secondary disabled:opacity-30
          disabled:pointer-events-none transition-all duration-200
          active:scale-95"
        aria-label="Página anterior"
      >
        <Icon icon="lucide:chevron-left" className="size-4" />
      </button>

      <div className="flex items-center gap-1">
        {pages.map((p, i) =>
          p === 'ellipsis' ? (
            <span
              key={`ellipsis-${i}`}
              className="flex items-center justify-center w-8 h-8 text-xs text-muted-foreground/50 select-none"
            >
              •••
            </span>
          ) : (
            <button
              key={p}
              type="button"
              disabled={p === page}
              onClick={() => onChange(p)}
              className={`relative flex items-center justify-center size-8 rounded-lg text-sm font-medium
                transition-all duration-200 select-none
                ${
                  p === page
                    ? 'bg-accent text-accent-foreground shadow-sm shadow-accent/20 scale-100'
                    : 'text-muted-foreground hover:text-foreground hover:bg-surface-secondary active:scale-95'
                }`}
              aria-label={`Ir a página ${p}`}
              aria-current={p === page ? 'page' : undefined}
            >
              {p}
            </button>
          ),
        )}
      </div>

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className="flex items-center justify-center size-8 rounded-lg text-muted-foreground
          hover:text-foreground hover:bg-surface-secondary disabled:opacity-30
          disabled:pointer-events-none transition-all duration-200
          active:scale-95"
        aria-label="Página siguiente"
      >
        <Icon icon="lucide:chevron-right" className="size-4" />
      </button>
    </nav>
  );
}
