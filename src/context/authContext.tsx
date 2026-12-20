import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';

import {
  deleteCurrentUser,
  fetchCurrentUser,
  loginUser,
  signupUser,
  updateCurrentUser,
  type UserProfile,
} from '@/lib/api';

const TOKEN_KEY = 'blushby_app_access_token';

function readStoredToken(): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return window.localStorage.getItem(TOKEN_KEY) || '';
  }
  return '';
}

function writeStoredToken(token: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_KEY);
    }
  }
}

interface AuthContextValue {
  accessToken: string;
  user: UserProfile | null;
  isRestoring: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (payload: {
    email: string;
    password: string;
    username: string;
    full_name?: string | null;
    gender: string;
    age: number;
    country?: string | null;
    preferred_gender: string;
  }) => Promise<{ emailConfirmationRequired: boolean }>;
  saveProfile: (payload: Parameters<typeof updateCurrentUser>[1]) => Promise<UserProfile>;
  signOut: () => void;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [accessToken, setAccessToken] = useState<string>(() => readStoredToken());
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isRestoring, setIsRestoring] = useState<boolean>(() => Boolean(readStoredToken()));

  useEffect(() => {
    const token = readStoredToken();
    if (!token) {
      return;
    }

    let cancelled = false;
    fetchCurrentUser(token)
      .then((profile) => {
        if (!cancelled) {
          setAccessToken(token);
          setUser(profile);
        }
      })
      .catch(() => {
        if (!cancelled) {
          writeStoredToken('');
          setAccessToken('');
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setIsRestoring(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const data = await loginUser({ email, password });
    const token = data.access_token || '';
    if (!token) {
      throw new Error(
        data.email_confirmation_required
          ? 'Please confirm your email before signing in.'
          : 'Login did not return an access token.'
      );
    }
    writeStoredToken(token);
    setAccessToken(token);
    if (data.user) {
      setUser(data.user);
      return;
    }
    const profile = await fetchCurrentUser(token);
    setUser(profile);
  };

  const signUp: AuthContextValue['signUp'] = async (payload) => {
    const data = await signupUser(payload);
    if (data.access_token) {
      writeStoredToken(data.access_token);
      setAccessToken(data.access_token);
      setUser(data.user || null);
      return { emailConfirmationRequired: false };
    }
    return { emailConfirmationRequired: Boolean(data.email_confirmation_required) };
  };

  const saveProfile: AuthContextValue['saveProfile'] = async (payload) => {
    if (!accessToken) {
      throw new Error('Not authenticated');
    }
    const updated = await updateCurrentUser(accessToken, payload);
    setUser(updated);
    return updated;
  };

  const signOut = () => {
    writeStoredToken('');
    setAccessToken('');
    setUser(null);
  };

  const deleteAccount = async () => {
    if (!accessToken) return;
    await deleteCurrentUser(accessToken);
    signOut();
  };

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        user,
        isRestoring,
        signIn,
        signUp,
        saveProfile,
        signOut,
        deleteAccount,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
