import { memo } from 'react';
import { useFriends } from '@/contexts/FriendsContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { UserPlus, UserMinus, Clock, Check, X, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface FriendActionsProps {
  personId: string;
  showDelete?: boolean;
  compact?: boolean;
}

export const FriendActions = memo(function FriendActions({ personId, showDelete = false, compact = false }: FriendActionsProps) {
  const { user } = useAuth();
  const { 
    getFriendshipStatus, 
    sendFriendRequest, 
    unfriend, 
    deletePerson,
    friendRequests,
    acceptFriendRequest,
    declineFriendRequest 
  } = useFriends();
  const { toast } = useToast();

  if (!user) return null;

  const status = getFriendshipStatus(personId);
  const incomingRequest = friendRequests.find(r => r.fromUserId === personId);

  const handleAddFriend = async () => {
    const result = await sendFriendRequest(personId);
    if (result.success) {
      toast({ title: 'Friend request sent!' });
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
  };

  const handleUnfriend = async () => {
    const result = await unfriend(personId);
    if (result.success) {
      toast({ title: 'Unfriended', description: 'Connection removed.' });
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
  };

  const handleDelete = async () => {
    const result = await deletePerson(personId);
    if (result.success) {
      toast({ title: 'Deleted', description: 'Person removed from your list.' });
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
  };

  const handleAccept = async () => {
    if (!incomingRequest) return;
    const result = await acceptFriendRequest(incomingRequest.id);
    if (result.success) {
      toast({ title: 'Friend added!' });
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
  };

  const handleDecline = async () => {
    if (!incomingRequest) return;
    const result = await declineFriendRequest(incomingRequest.id);
    if (result.success) {
      toast({ title: 'Request declined' });
    }
  };

  const buttonSize = compact ? 'sm' : 'default';
  const iconSize = compact ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <div className="flex items-center gap-2">
      {status === 'none' && (
        <Button size={buttonSize} variant="outline" onClick={handleAddFriend}>
          <UserPlus className={iconSize} />
          {!compact && <span>Add Friend</span>}
        </Button>
      )}

      {status === 'pending_sent' && (
        <Button size={buttonSize} variant="secondary" disabled>
          <Clock className={iconSize} />
          {!compact && <span>Request Sent</span>}
        </Button>
      )}

      {status === 'pending_received' && (
        <>
          <Button size={buttonSize} onClick={handleAccept}>
            <Check className={iconSize} />
            {!compact && <span>Accept</span>}
          </Button>
          <Button size={buttonSize} variant="outline" onClick={handleDecline}>
            <X className={iconSize} />
          </Button>
        </>
      )}

      {status === 'friends' && (
        <Button size={buttonSize} variant="outline" onClick={handleUnfriend}>
          <UserMinus className={iconSize} />
          {!compact && <span>Unfriend</span>}
        </Button>
      )}

      {showDelete && (
        <Button size={buttonSize} variant="ghost" onClick={handleDelete} className="text-destructive hover:text-destructive">
          <Trash2 className={iconSize} />
        </Button>
      )}
    </div>
  );
});
