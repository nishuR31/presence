import { memo, useMemo, useState } from 'react';
import { Person, STATUS_CONFIG } from '@/types/presence';
import { StatusIndicator } from './StatusIndicator';
import { FriendActions } from './FriendActions';
import { FriendProfileCard } from './FriendProfileCard';
import { cn } from '@/lib/utils';
import { Clock, AlertTriangle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';

interface PersonCardProps {
  person: Person;
  compact?: boolean;
  onClick?: () => void;
  showFriendActions?: boolean;
  showDelete?: boolean;
  showProfile?: boolean;
}

export const PersonCard = memo(function PersonCard({
  person,
  compact = false,
  onClick,
  showFriendActions = true,
  showDelete = false,
  showProfile = true,
}: PersonCardProps) {
  const { user } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const statusConfig = STATUS_CONFIG[person.status];
  const timeAgo = useMemo(
    () => formatDistanceToNow(person.lastUpdated, { addSuffix: true }),
    [person.lastUpdated]
  );

  const initials = useMemo(() => {
    return person.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  }, [person.name]);

  const handleCardClick = () => {
    if (onClick) {
      onClick();
    } else if (showProfile) {
      setProfileOpen(true);
    }
  };

  if (compact) {
    return (
      <>
        <div
          onClick={handleCardClick}
          className={cn(
            'glass-card p-3 cursor-pointer transition-all duration-200',
            'hover:border-primary/30 hover:scale-[1.02]',
            person.priorityLevel === 'critical' && 'priority-critical'
          )}
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                {initials}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5">
                <StatusIndicator status={person.status} size="sm" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{person.name}</p>
              <p className="text-xs text-muted-foreground truncate">{statusConfig.label}</p>
            </div>
            {showFriendActions && user && (
              <FriendActions personId={person.id} compact showDelete={showDelete} />
            )}
          </div>
        </div>
        {showProfile && (
          <FriendProfileCard person={person} open={profileOpen} onOpenChange={setProfileOpen} />
        )}
      </>
    );
  }

  return (
    <>
      <div
        onClick={handleCardClick}
        className={cn(
          'glass-card p-4 cursor-pointer transition-all duration-200 fade-in',
          'hover:border-primary/30 hover:scale-[1.01]',
          person.priorityLevel === 'critical' && 'priority-critical'
        )}
      >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-sm font-semibold">
            {person.avatar ? (
              <img
                src={person.avatar}
                alt={person.name}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          <div className="absolute -bottom-1 -right-1">
            <StatusIndicator status={person.status} size="md" />
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold truncate">{person.name}</h3>
            {person.priorityLevel === 'critical' && (
              <AlertTriangle className="w-4 h-4 text-status-emergency flex-shrink-0" />
            )}
          </div>
          <p className="text-sm text-muted-foreground truncate">{person.role}</p>

          {/* Status */}
          <div className="mt-2 flex items-center gap-2">
            <span
              className={cn(
                'text-xs font-medium px-2 py-0.5 rounded-full',
                `bg-${statusConfig.color}/20 text-${statusConfig.color}`
              )}
              style={{
                backgroundColor: `hsl(var(--${statusConfig.color}) / 0.15)`,
                color: `hsl(var(--${statusConfig.color}))`,
              }}
            >
              {statusConfig.label}
            </span>
            {statusConfig.canContact && (
              <span className="text-xs text-status-available">● Contactable</span>
            )}
          </div>

          {/* Status Reason */}
          {person.statusReason && (
            <p className="mt-2 text-xs text-muted-foreground italic">
              "{person.statusReason}"
            </p>
          )}

          {/* Tags */}
          <div className="mt-2 flex flex-wrap gap-1">
            {person.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="tag-badge">
                {tag}
              </span>
            ))}
          </div>

          {/* Last Updated */}
          <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            <span>Updated {timeAgo}</span>
          </div>

          {/* Friend Actions */}
          {showFriendActions && user && (
            <div className="mt-3 pt-3 border-t border-border">
              <FriendActions personId={person.id} showDelete={showDelete} />
            </div>
          )}
        </div>
      </div>
      </div>
      {showProfile && (
        <FriendProfileCard person={person} open={profileOpen} onOpenChange={setProfileOpen} />
      )}
    </>
  );
});
