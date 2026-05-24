import { useState, useMemo } from 'react';
import { Search, UserPlus, X, Phone, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { mockPeople } from '@/data/mockData';
import { useFriends } from '@/contexts/FriendsContext';
import { useAuth } from '@/contexts/AuthContext';
import { StatusIndicator } from '@/components/StatusIndicator';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function AddFriendSearch() {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'name' | 'phone'>('name');
  const { sendFriendRequest, getFriendshipStatus } = useFriends();
  const { user } = useAuth();
  const { toast } = useToast();

  const filteredPeople = useMemo(() => {
    if (!searchQuery.trim()) return [];
    
    const query = searchQuery.toLowerCase().trim();
    
    return mockPeople.filter((person) => {
      // Don't show yourself - compare by email if available
      if (user?.email && person.email?.toLowerCase() === user.email.toLowerCase()) return false;
      
      if (searchType === 'name') {
        return person.name.toLowerCase().includes(query);
      } else {
        // Phone search - remove non-digits for comparison
        const phoneDigits = person.phone?.replace(/\D/g, '') || '';
        const queryDigits = query.replace(/\D/g, '');
        return phoneDigits.includes(queryDigits) && queryDigits.length >= 3;
      }
    });
  }, [searchQuery, searchType, user?.email]);

  const handleAddFriend = async (personId: string, personName: string) => {
    const result = await sendFriendRequest(personId);
    if (result.success) {
      toast({
        title: 'Friend request sent!',
        description: `Request sent to ${personName}`,
      });
    } else {
      toast({
        title: 'Failed to send request',
        description: result.error,
        variant: 'destructive',
      });
    }
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <UserPlus className="w-4 h-4" />
          Add Friend
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-primary" />
            Add a Friend
          </DialogTitle>
        </DialogHeader>

        <Tabs value={searchType} onValueChange={(v) => setSearchType(v as 'name' | 'phone')}>
          <TabsList className="w-full">
            <TabsTrigger value="name" className="flex-1 gap-2">
              <User className="w-4 h-4" />
              By Name
            </TabsTrigger>
            <TabsTrigger value="phone" className="flex-1 gap-2">
              <Phone className="w-4 h-4" />
              By Phone
            </TabsTrigger>
          </TabsList>

          <TabsContent value="name" className="mt-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-secondary/50"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </TabsContent>

          <TabsContent value="phone" className="mt-4">
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Enter phone number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-secondary/50"
                type="tel"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Results */}
        <div className="mt-4 max-h-64 overflow-y-auto space-y-2">
          {searchQuery && filteredPeople.length === 0 && (
            <p className="text-center text-muted-foreground py-4">
              No people found matching "{searchQuery}"
            </p>
          )}
          
          {filteredPeople.map((person) => {
            const status = getFriendshipStatus(person.id);
            
            return (
              <div
                key={person.id}
                className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-sm font-medium">
                        {person.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <StatusIndicator status={person.status} size="sm" className="absolute -bottom-0.5 -right-0.5" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{person.name}</p>
                    <p className="text-xs text-muted-foreground">{person.role}</p>
                    {searchType === 'phone' && person.phone && (
                      <p className="text-xs text-primary">{person.phone}</p>
                    )}
                  </div>
                </div>
                
                {status === 'none' && (
                  <Button
                    size="sm"
                    onClick={() => handleAddFriend(person.id, person.name)}
                  >
                    <UserPlus className="w-4 h-4" />
                  </Button>
                )}
                {status === 'pending_sent' && (
                  <span className="text-xs text-muted-foreground px-2 py-1 rounded bg-secondary">
                    Pending
                  </span>
                )}
                {status === 'friends' && (
                  <span className="text-xs text-status-available px-2 py-1 rounded bg-status-available/10">
                    Friends
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
