import { useState } from 'react';
import { Activity, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusType, STATUS_CONFIG } from '@/types/presence';
import { StatusIndicator } from '@/components/StatusIndicator';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface StatusUpdateSectionProps {
  currentStatus: StatusType;
  currentReason?: string;
  onStatusChange: (status: StatusType, reason?: string) => void;
}

const STATUS_OPTIONS: StatusType[] = ['available', 'busy', 'focus', 'meeting', 'dnd', 'emergency', 'offline'];

export function StatusUpdateSection({ 
  currentStatus, 
  currentReason, 
  onStatusChange 
}: StatusUpdateSectionProps) {
  const [selectedStatus, setSelectedStatus] = useState<StatusType>(currentStatus);
  const [reason, setReason] = useState(currentReason || '');
  const [isOpen, setIsOpen] = useState(false);

  const handleStatusSelect = (status: StatusType) => {
    setSelectedStatus(status);
    setIsOpen(false);
  };

  const handleSave = () => {
    onStatusChange(selectedStatus, reason.trim() || undefined);
  };

  const hasChanges = selectedStatus !== currentStatus || reason !== (currentReason || '');
  const config = STATUS_CONFIG[selectedStatus];

  return (
    <div className="glass-card p-6">
      <h2 className="font-semibold mb-4 flex items-center gap-2">
        <Activity className="w-4 h-4" />
        Your Status
      </h2>
      
      <div className="space-y-4">
        {/* Status Selector */}
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">Current Status</label>
          <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-between h-12"
              >
                <div className="flex items-center gap-3">
                  <StatusIndicator status={selectedStatus} size="md" />
                  <div className="text-left">
                    <p className="font-medium">{config.label}</p>
                    <p className="text-xs text-muted-foreground">{config.description}</p>
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[--radix-popover-trigger-width] p-2 bg-popover" align="start">
              <div className="space-y-1">
                {STATUS_OPTIONS.map((status) => {
                  const statusConfig = STATUS_CONFIG[status];
                  return (
                    <button
                      key={status}
                      onClick={() => handleStatusSelect(status)}
                      className={cn(
                        "w-full flex items-center gap-3 p-3 rounded-lg transition-colors",
                        "hover:bg-accent",
                        selectedStatus === status && "bg-accent"
                      )}
                    >
                      <StatusIndicator status={status} size="md" />
                      <div className="text-left">
                        <p className="font-medium text-sm">{statusConfig.label}</p>
                        <p className="text-xs text-muted-foreground">{statusConfig.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* Reason Input */}
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">Status Reason (optional)</label>
          <Input
            placeholder="e.g., Working on project deadline..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="bg-secondary/50"
            maxLength={100}
          />
          <p className="text-xs text-muted-foreground mt-1">
            {reason.length}/100 characters
          </p>
        </div>

        {/* Save Button */}
        <Button 
          onClick={handleSave}
          disabled={!hasChanges}
          className="w-full"
        >
          Update Status
        </Button>
      </div>
    </div>
  );
}
