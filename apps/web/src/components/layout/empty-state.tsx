import { Card } from '@heroui/react';
import { Icon } from '@iconify/react';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon = 'lucide:inbox', title, description, action }: EmptyStateProps) {
  return (
    <Card className="w-full border border-border/50 shadow-sm">
      <Card.Content className="flex flex-col items-center justify-center gap-3 py-16">
        <Icon icon={icon} className="size-12 text-muted" />
        <p className="text-muted">{title}</p>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
        {action && <div className="mt-1">{action}</div>}
      </Card.Content>
    </Card>
  );
}
