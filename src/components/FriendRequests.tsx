import { memo } from 'react';
import { useFriends } from '@/contexts/FriendsContext';
import { mockPeople } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { Check, X, UserPlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const FriendRequests = memo(function FriendRequests() {
  const { friendRequests, acceptFriendRequest, declineFriendRequest } = useFriends();
  const { toast } = useToast();

  if (friendRequests.length === 0) {
    return null;
  }

  const handleAccept = async (requestId: string) => {
    const result = await acceptFriendRequest(requestId);
    if (result.success) {
      toast({ title: 'Friend added!' });
    }
  };

  const handleDecline = async (requestId: string) => {
    const result = await declineFriendRequest(requestId);
    if (result.success) {
      toast({ title: 'Request declined' });
    }
  };

  return (
    <div className="glass-card p-4">
      <div className="flex items-center gap-2 mb-4">
        <UserPlus className="w-5 h-5 text-primary" />
        <h3 className="font-semibold">Friend Requests</h3>
        <span className="ml-auto px-2 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-medium">
          {friendRequests.length}
        </span>
      </div>

      <div className="space-y-3">
        {friendRequests.map((request) => {
          const person = mockPeople.find(p => p.id === request.fromUserId);
          if (!person) return null;

          return (
            <div key={request.id} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                <span className="text-sm font-medium">
                  {person.name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{person.name}</p>
                <p className="text-xs text-muted-foreground truncate">{person.role}</p>
              </div>
              <div className="flex items-center gap-1">
                <Button size="sm" onClick={() => handleAccept(request.id)}>
                  <Check className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleDecline(request.id)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
