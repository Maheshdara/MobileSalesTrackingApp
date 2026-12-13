'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { authApi } from '@/services/authApi';
import { BusinessSettings, User } from '@/types';

interface AuthContextValue {
  user: User | null;
  businessSettings: BusinessSettings;
  loading: boolean;
  refreshAuth: () => Promise<void>;
  setAuthState: (user: User, settings: BusinessSettings) => void;
  updateUser: (user: User) => void;
  updateBusinessSettings: (settings: BusinessSettings) => void;
  logout: () => Promise<void>;
}

const DEFAULT_SETTINGS: BusinessSettings = {
  businessName: 'My Business',
  currency: 'INR',
  shopAddress: '',
  contactNumber: '',
  gstNumber: '',
  shopLogo: '',
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [businessSettings, setBusinessSettings] =
    useState<BusinessSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const refreshAuth = useCallback(async () => {
    try {
      setLoading(true);
      const data = await authApi.me();
      setUser(data.user);
      setBusinessSettings(data.businessSettings || DEFAULT_SETTINGS);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const setAuthState = useCallback(
    (nextUser: User, nextSettings: BusinessSettings) => {
      setUser(nextUser);
      setBusinessSettings(nextSettings || DEFAULT_SETTINGS);
      setLoading(false);
    },
    []
  );

  const updateUser = useCallback((nextUser: User) => {
    setUser(nextUser);
  }, []);

  const updateBusinessSettings = useCallback((nextSettings: BusinessSettings) => {
    setBusinessSettings(nextSettings);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
      setUser(null);
      toast.success('Logged out successfully');
      router.push('/login');
    } catch {
      toast.error('Failed to logout');
    }
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        businessSettings,
        loading,
        refreshAuth,
        setAuthState,
        updateUser,
        updateBusinessSettings,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
