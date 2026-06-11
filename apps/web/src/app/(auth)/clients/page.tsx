'use client';
import { RoleGuard } from '@/components/ui/role-guard';
import { ClientCards } from '@/features/clients/components/client-cards';

export default function ClientsPage() {
  return (
    <RoleGuard roles="trainer">
      <ClientCards />
    </RoleGuard>
  );
}
