import { Person, STATUS_CONFIG } from '@/types/presence';
import { StatusIndicator } from '@/components/StatusIndicator';
import { FriendActions } from '@/components/FriendActions';
import { Phone, Mail, Clock, Tag, AlertTriangle, X } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface FriendProfileCardProps {
  person: Person;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FriendProfileCard({ person, open, onOpenChange }: FriendProfileCardProps) {
  const statusConfig = STATUS_CONFIG[person.status];
  const lastUpdated = formatDistanceToNow(person.lastUpdated, { addSuffix: true });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden">
        {/* Header with status color */}
        <div className={cn(
          "p-6 pb-12 relative",
          `bg-${statusConfig.color}/20`
        )}>
          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          {/* Avatar */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center border-4 border-background shadow-lg">
                {person.avatar ? (
                  <img
                    src={person.avatar}
                    alt={person.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-bold text-foreground">
                    {person.name.split(' ').map(n => n[0]).join('')}
                  </span>
                )}
              </div>
              <StatusIndicator
                status={person.status}
                size="lg"
                className="absolute bottom-1 right-1 ring-4 ring-background"
              />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pb-6 -mt-6">
          {/* Name & Role */}
          <div className="text-center mb-4">
            <h2 className="text-xl font-bold">{person.name}</h2>
            <p className="text-muted-foreground">{person.role}</p>
            
            {person.priorityLevel === 'critical' && (
              <span className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full bg-status-emergency/10 text-status-emergency text-xs">
                <AlertTriangle className="w-3 h-3" />
                Critical Contact
              </span>
            )}
          </div>

          {/* Status Card */}
          <div className={cn(
            "p-4 rounded-lg mb-4",
            `bg-${statusConfig.color}/10 border border-${statusConfig.color}/20`
          )}>
            <div className="flex items-center gap-2 mb-1">
              <div className={cn("w-2 h-2 rounded-full", `bg-${statusConfig.color}`)} />
              <span className="font-medium">{statusConfig.label}</span>
            </div>
            {person.statusReason && (
              <p className="text-sm text-muted-foreground ml-4">{person.statusReason}</p>
            )}
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Updated {lastUpdated}
            </p>
          </div>

          {/* Bio */}
          {person.bio && (
            <p className="text-sm text-muted-foreground mb-4 text-center italic">
              "{person.bio}"
            </p>
          )}

          {/* Contact Info */}
          <div className="space-y-2 mb-4">
            {person.phone && (
              <a
                href={`tel:${person.phone}`}
                className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
              >
                <Phone className="w-4 h-4 text-primary" />
                <span className="text-sm">{person.phone}</span>
              </a>
            )}
            {person.email && (
              <a
                href={`mailto:${person.email}`}
                className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
              >
                <Mail className="w-4 h-4 text-primary" />
                <span className="text-sm">{person.email}</span>
              </a>
            )}
          </div>

          {/* Tags */}
          {person.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-4 justify-center">
              {person.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary/50 text-xs text-muted-foreground"
                >
                  <Tag className="w-3 h-3" />
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Actions */}
          <FriendActions personId={person.id} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
