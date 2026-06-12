'use client';

import { Button, SearchField } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDebounce } from '@/hooks/use-debounce';
import { RefreshButton } from '@/components/data-table/refresh-button';
import { RoleGuard } from '@/components/ui/role-guard';
import { RoutinesTable } from '@/features/routines/components/routines-table';
import { ROUTINES_KEY } from '@/features/routines/hooks/use-routine-queries';
import { PER_PAGE } from '@/features/routines/constants';

export default function RoutinesPage() {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState('');
  const search = useDebounce(searchInput, 500);
  const [page, setPage] = useState(1);

  const queryKey = [...ROUTINES_KEY, { page, perPage: PER_PAGE, search }];

  return (
    <RoleGuard roles="trainer">
      <div className="space-y-4 animate-fade-in-up">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight">Rutinas</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Gestiona tu biblioteca de plantillas de entrenamiento
            </p>
          </div>
          <div className="flex items-center gap-2">
            <RefreshButton queryKey={queryKey} />
            <Button variant="primary" onPress={() => router.push('/routines/nueva')}>
              <Icon icon="lucide:plus" className="size-4" />
              Nueva rutina
            </Button>
          </div>
        </div>

        {/* Search */}
        <SearchField
          className="w-full max-w-sm"
          variant="secondary"
          value={searchInput}
          onChange={setSearchInput}
        >
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input placeholder="Buscar rutina…" />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>

        {/* Table */}
        <RoutinesTable search={search} page={page} onPageChange={setPage} />
      </div>
    </RoleGuard>
  );
}
