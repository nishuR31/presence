import { memo } from 'react';
import { StatusType, STATUS_CONFIG } from '@/types/presence';
import { cn } from '@/lib/utils';

interface StatusIndicatorProps {
  status: StatusType;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: 'w-2 h-2',
  md: 'w-3 h-3',
  lg: 'w-4 h-4',
};

export const StatusIndicator = memo(function StatusIndicator({
  status,
  size = 'md',
  showLabel = false,
  className,
}: StatusIndicatorProps) {
  const config = STATUS_CONFIG[status];

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div
        className={cn(
          'status-indicator',
          sizeClasses[size],
          config.color
        )}
        title={config.label}
      />
      {showLabel && (
        <span className="text-sm text-muted-foreground">{config.label}</span>
      )}
    </div>
  );
});
