import { memo, useCallback } from 'react';
import { StatusType, STATUS_CONFIG } from '@/types/presence';
import { cn } from '@/lib/utils';

interface StatusFilterProps {
  selectedStatuses: StatusType[];
  onStatusToggle: (status: StatusType) => void;
  counts: Record<string, number>;
}

export const StatusFilter = memo(function StatusFilter({
  selectedStatuses,
  onStatusToggle,
  counts,
}: StatusFilterProps) {
  const statuses = Object.values(STATUS_CONFIG);

  return (
    <div className="flex flex-wrap gap-2">
      {statuses.map((status) => {
        const isSelected = selectedStatuses.includes(status.type);
        const count = counts[status.type] || 0;

        return (
          <button
            key={status.type}
            onClick={() => onStatusToggle(status.type)}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200',
              'border',
              isSelected
                ? 'border-primary/50 bg-primary/10 text-foreground'
                : 'border-border bg-secondary/30 text-muted-foreground hover:border-muted-foreground/30'
            )}
          >
            <span
              className={cn('w-2 h-2 rounded-full', status.color)}
            />
            <span>{status.label}</span>
            <span
              className={cn(
                'px-1.5 py-0.5 rounded-full text-xs',
                isSelected ? 'bg-primary/20' : 'bg-muted'
              )}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
});
