import { memo } from 'react';
import { cn } from '@/lib/utils';

interface LiveIndicatorProps {
  className?: string;
}

export const LiveIndicator = memo(function LiveIndicator({ className }: LiveIndicatorProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-available opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-status-available"></span>
      </span>
      <span className="text-xs font-medium text-status-available uppercase tracking-wider">
        Live
      </span>
    </div>
  );
});
