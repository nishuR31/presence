import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { Person } from '@/types/presence';
import { mockPeople } from '@/data/mockData';

export type FriendshipStatus = 'none' | 'pending_sent' | 'pending_received' | 'friends';

interface FriendRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  createdAt: string;
}

interface Friendship {
  id: string;
  user1Id: string;
  user2Id: string;
  createdAt: string;
}

interface FriendsContextType {
  friends: Person[];
  friendRequests: FriendRequest[];
  sentRequests: FriendRequest[];
  sendFriendRequest: (personId: string) => Promise<{ success: boolean; error?: string }>;
  acceptFriendRequest: (requestId: string) => Promise<{ success: boolean; error?: string }>;
  declineFriendRequest: (requestId: string) => Promise<{ success: boolean; error?: string }>;
  unfriend: (personId: string) => Promise<{ success: boolean; error?: string }>;
  deletePerson: (personId: string) => Promise<{ success: boolean; error?: string }>;
  getFriendshipStatus: (personId: string) => FriendshipStatus;
  isLoading: boolean;
}

const FriendsContext = createContext<FriendsContextType | undefined>(undefined);

const FRIEND_REQUESTS_KEY = 'presence_friend_requests';
const FRIENDSHIPS_KEY = 'presence_friendships';
const DELETED_PEOPLE_KEY = 'presence_deleted_people';

export function FriendsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [friendships, setFriendships] = useState<Friendship[]>([]);
  const [deletedPeople, setDeletedPeople] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load from localStorage
  useEffect(() => {
    const requests = JSON.parse(localStorage.getItem(FRIEND_REQUESTS_KEY) || '[]');
    const ships = JSON.parse(localStorage.getItem(FRIENDSHIPS_KEY) || '[]');
    const deleted = JSON.parse(localStorage.getItem(DELETED_PEOPLE_KEY) || '[]');
    setFriendRequests(requests);
    setFriendships(ships);
    setDeletedPeople(deleted);
    setIsLoading(false);
  }, []);

  // Get friends list
  const friends = mockPeople.filter(person => {
    if (deletedPeople.includes(person.id)) return false;
    return friendships.some(f => 
      (f.user1Id === user?.id && f.user2Id === person.id) ||
      (f.user2Id === user?.id && f.user1Id === person.id)
    );
  });

  // Get incoming friend requests
  const incomingRequests = friendRequests.filter(r => r.toUserId === user?.id);
  
  // Get sent friend requests
  const sentRequests = friendRequests.filter(r => r.fromUserId === user?.id);

  const getFriendshipStatus = useCallback((personId: string): FriendshipStatus => {
    if (!user) return 'none';

    // Check if already friends
    const isFriend = friendships.some(f => 
      (f.user1Id === user.id && f.user2Id === personId) ||
      (f.user2Id === user.id && f.user1Id === personId)
    );
    if (isFriend) return 'friends';

    // Check for pending requests
    const sentRequest = friendRequests.find(r => r.fromUserId === user.id && r.toUserId === personId);
    if (sentRequest) return 'pending_sent';

    const receivedRequest = friendRequests.find(r => r.fromUserId === personId && r.toUserId === user.id);
    if (receivedRequest) return 'pending_received';

    return 'none';
  }, [user, friendships, friendRequests]);

  const sendFriendRequest = useCallback(async (personId: string): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'Not logged in' };

    const status = getFriendshipStatus(personId);
    if (status !== 'none') {
      return { success: false, error: 'Request already exists or already friends' };
    }

    const newRequest: FriendRequest = {
      id: crypto.randomUUID(),
      fromUserId: user.id,
      toUserId: personId,
      createdAt: new Date().toISOString(),
    };

    const updatedRequests = [...friendRequests, newRequest];
    setFriendRequests(updatedRequests);
    localStorage.setItem(FRIEND_REQUESTS_KEY, JSON.stringify(updatedRequests));

    return { success: true };
  }, [user, friendRequests, getFriendshipStatus]);

  const acceptFriendRequest = useCallback(async (requestId: string): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'Not logged in' };

    const request = friendRequests.find(r => r.id === requestId);
    if (!request) return { success: false, error: 'Request not found' };
    if (request.toUserId !== user.id) return { success: false, error: 'Not your request' };

    // Create friendship
    const newFriendship: Friendship = {
      id: crypto.randomUUID(),
      user1Id: request.fromUserId,
      user2Id: request.toUserId,
      createdAt: new Date().toISOString(),
    };

    const updatedFriendships = [...friendships, newFriendship];
    setFriendships(updatedFriendships);
    localStorage.setItem(FRIENDSHIPS_KEY, JSON.stringify(updatedFriendships));

    // Remove the request
    const updatedRequests = friendRequests.filter(r => r.id !== requestId);
    setFriendRequests(updatedRequests);
    localStorage.setItem(FRIEND_REQUESTS_KEY, JSON.stringify(updatedRequests));

    return { success: true };
  }, [user, friendRequests, friendships]);

  const declineFriendRequest = useCallback(async (requestId: string): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'Not logged in' };

    const request = friendRequests.find(r => r.id === requestId);
    if (!request) return { success: false, error: 'Request not found' };

    const updatedRequests = friendRequests.filter(r => r.id !== requestId);
    setFriendRequests(updatedRequests);
    localStorage.setItem(FRIEND_REQUESTS_KEY, JSON.stringify(updatedRequests));

    return { success: true };
  }, [user, friendRequests]);

  const unfriend = useCallback(async (personId: string): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'Not logged in' };

    const updatedFriendships = friendships.filter(f => 
      !((f.user1Id === user.id && f.user2Id === personId) ||
        (f.user2Id === user.id && f.user1Id === personId))
    );

    setFriendships(updatedFriendships);
    localStorage.setItem(FRIENDSHIPS_KEY, JSON.stringify(updatedFriendships));

    return { success: true };
  }, [user, friendships]);

  const deletePerson = useCallback(async (personId: string): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'Not logged in' };

    // Remove from friendships
    const updatedFriendships = friendships.filter(f => 
      f.user1Id !== personId && f.user2Id !== personId
    );
    setFriendships(updatedFriendships);
    localStorage.setItem(FRIENDSHIPS_KEY, JSON.stringify(updatedFriendships));

    // Remove any friend requests
    const updatedRequests = friendRequests.filter(r => 
      r.fromUserId !== personId && r.toUserId !== personId
    );
    setFriendRequests(updatedRequests);
    localStorage.setItem(FRIEND_REQUESTS_KEY, JSON.stringify(updatedRequests));

    // Add to deleted list
    const updatedDeleted = [...deletedPeople, personId];
    setDeletedPeople(updatedDeleted);
    localStorage.setItem(DELETED_PEOPLE_KEY, JSON.stringify(updatedDeleted));

    return { success: true };
  }, [user, friendships, friendRequests, deletedPeople]);

  return (
    <FriendsContext.Provider value={{
      friends,
      friendRequests: incomingRequests,
      sentRequests,
      sendFriendRequest,
      acceptFriendRequest,
      declineFriendRequest,
      unfriend,
      deletePerson,
      getFriendshipStatus,
      isLoading,
    }}>
      {children}
    </FriendsContext.Provider>
  );
}

export function useFriends() {
  const context = useContext(FriendsContext);
  if (context === undefined) {
    throw new Error('useFriends must be used within a FriendsProvider');
  }
  return context;
}
