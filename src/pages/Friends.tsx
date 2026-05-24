import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useFriends } from '@/contexts/FriendsContext';
import { useAuth } from '@/contexts/AuthContext';
import { PersonCard } from '@/components/PersonCard';
import { FriendRequests } from '@/components/FriendRequests';
import { AddFriendSearch } from '@/components/AddFriendSearch';
import { PullToRefresh } from '@/components/PullToRefresh';
import { Heart, ArrowLeft, UserX } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Friends() {
  const { friends, isLoading } = useFriends();
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen">
        <div className="container mx-auto px-4 py-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          
          <div className="glass-card p-12 text-center">
            <UserX className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Sign in Required</h2>
            <p className="text-muted-foreground mb-4">
              Please sign in to view your friends list.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { toast } = useToast();

  const handleRefresh = useCallback(async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({ title: 'Refreshed', description: 'Friends list updated' });
  }, [toast]);

  return (
    <PullToRefresh onRefresh={handleRefresh} className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-primary/10">
              <Heart className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gradient">Friends</h1>
              <p className="text-muted-foreground">
                {friends.length} friend{friends.length !== 1 ? 's' : ''} • Live status updates
              </p>
            </div>
          </div>
          <AddFriendSearch />
        </div>

        {/* Friend Requests Section */}
        <FriendRequests />

        {/* Friends List */}
        {isLoading ? (
          <div className="glass-card p-12 text-center">
            <div className="animate-pulse">Loading friends...</div>
          </div>
        ) : friends.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h2 className="text-xl font-semibold mb-2">No Friends Yet</h2>
            <p className="text-muted-foreground mb-4">
              Head over to the People page to find and add friends.
            </p>
            <Link
              to="/people"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Browse People
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {friends.map((friend) => (
              <PersonCard key={friend.id} person={friend} />
            ))}
          </div>
        )}
      </div>
    </PullToRefresh>
  );
}
