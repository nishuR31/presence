import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import * as OTPAuth from 'otpauth';
import { StatusType } from '@/types/presence';

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  totpEnabled: boolean;
  totpSecret?: string;
  status: StatusType;
  statusReason?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string, totpCode?: string) => Promise<{ success: boolean; error?: string; requiresTOTP?: boolean }>;
  signup: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  setupTOTP: () => { secret: string; uri: string };
  verifyAndEnableTOTP: (code: string) => Promise<{ success: boolean; error?: string }>;
  disableTOTP: (code: string) => Promise<{ success: boolean; error?: string }>;
  updateStatus: (status: StatusType, reason?: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_KEY = 'presence_users';
const CURRENT_USER_KEY = 'presence_current_user';
const PENDING_TOTP_KEY = 'presence_pending_totp';

interface StoredUser extends Omit<User, 'createdAt'> {
  createdAt: string;
  passwordHash: string;
  status: StatusType;
  statusReason?: string;
}

// Simple hash function for demo (in production, use proper backend hashing)
const simpleHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36);
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUserId = localStorage.getItem(CURRENT_USER_KEY);
    if (storedUserId) {
      const users: StoredUser[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      const storedUser = users.find(u => u.id === storedUserId);
      if (storedUser) {
        setUser({
          ...storedUser,
          createdAt: new Date(storedUser.createdAt),
          status: storedUser.status || 'available',
          statusReason: storedUser.statusReason,
        });
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string, totpCode?: string): Promise<{ success: boolean; error?: string; requiresTOTP?: boolean }> => {
    const users: StoredUser[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const storedUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!storedUser) {
      return { success: false, error: 'User not found' };
    }

    if (storedUser.passwordHash !== simpleHash(password)) {
      return { success: false, error: 'Invalid password' };
    }

    if (storedUser.totpEnabled && storedUser.totpSecret) {
      if (!totpCode) {
        return { success: false, requiresTOTP: true };
      }

      const totp = new OTPAuth.TOTP({
        secret: OTPAuth.Secret.fromBase32(storedUser.totpSecret),
        algorithm: 'SHA1',
        digits: 6,
        period: 30,
      });

      const isValid = totp.validate({ token: totpCode, window: 1 }) !== null;
      if (!isValid) {
        return { success: false, error: 'Invalid TOTP code' };
      }
    }

    const userObj: User = {
      id: storedUser.id,
      email: storedUser.email,
      name: storedUser.name,
      createdAt: new Date(storedUser.createdAt),
      totpEnabled: storedUser.totpEnabled,
      status: storedUser.status || 'available',
      statusReason: storedUser.statusReason,
    };

    setUser(userObj);
    localStorage.setItem(CURRENT_USER_KEY, storedUser.id);
    return { success: true };
  }, []);

  const signup = useCallback(async (email: string, password: string, name: string): Promise<{ success: boolean; error?: string }> => {
    const users: StoredUser[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');

    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: 'Email already registered' };
    }

    if (password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters' };
    }

    const newUser: StoredUser = {
      id: crypto.randomUUID(),
      email,
      name,
      passwordHash: simpleHash(password),
      createdAt: new Date().toISOString(),
      totpEnabled: false,
      status: 'available',
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    const userObj: User = {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      createdAt: new Date(newUser.createdAt),
      totpEnabled: false,
      status: 'available',
    };

    setUser(userObj);
    localStorage.setItem(CURRENT_USER_KEY, newUser.id);
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
    localStorage.removeItem(PENDING_TOTP_KEY);
  }, []);

  const setupTOTP = useCallback(() => {
    const secret = new OTPAuth.Secret({ size: 20 });
    const totp = new OTPAuth.TOTP({
      issuer: 'Presence',
      label: user?.email || 'user',
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret,
    });

    const secretBase32 = secret.base32;
    localStorage.setItem(PENDING_TOTP_KEY, secretBase32);

    return {
      secret: secretBase32,
      uri: totp.toString(),
    };
  }, [user]);

  const verifyAndEnableTOTP = useCallback(async (code: string): Promise<{ success: boolean; error?: string }> => {
    const pendingSecret = localStorage.getItem(PENDING_TOTP_KEY);
    if (!pendingSecret) {
      return { success: false, error: 'No pending TOTP setup' };
    }

    const totp = new OTPAuth.TOTP({
      secret: OTPAuth.Secret.fromBase32(pendingSecret),
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
    });

    const isValid = totp.validate({ token: code, window: 1 }) !== null;
    if (!isValid) {
      return { success: false, error: 'Invalid code' };
    }

    // Update user in storage
    const users: StoredUser[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const userIndex = users.findIndex(u => u.id === user?.id);
    if (userIndex !== -1) {
      users[userIndex].totpEnabled = true;
      users[userIndex].totpSecret = pendingSecret;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    setUser(prev => prev ? { ...prev, totpEnabled: true } : null);
    localStorage.removeItem(PENDING_TOTP_KEY);
    return { success: true };
  }, [user]);

  const disableTOTP = useCallback(async (code: string): Promise<{ success: boolean; error?: string }> => {
    const users: StoredUser[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const storedUser = users.find(u => u.id === user?.id);

    if (!storedUser?.totpSecret) {
      return { success: false, error: 'TOTP not enabled' };
    }

    const totp = new OTPAuth.TOTP({
      secret: OTPAuth.Secret.fromBase32(storedUser.totpSecret),
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
    });

    const isValid = totp.validate({ token: code, window: 1 }) !== null;
    if (!isValid) {
      return { success: false, error: 'Invalid code' };
    }

    // Update user in storage
    const userIndex = users.findIndex(u => u.id === user?.id);
    if (userIndex !== -1) {
      users[userIndex].totpEnabled = false;
      delete users[userIndex].totpSecret;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    setUser(prev => prev ? { ...prev, totpEnabled: false } : null);
    return { success: true };
  }, [user]);

  const updateStatus = useCallback((status: StatusType, reason?: string) => {
    if (!user) return;

    const users: StoredUser[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      users[userIndex].status = status;
      users[userIndex].statusReason = reason;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    setUser(prev => prev ? { ...prev, status, statusReason: reason } : null);
  }, [user]);

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      login,
      signup,
      logout,
      setupTOTP,
      verifyAndEnableTOTP,
      disableTOTP,
      updateStatus,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
