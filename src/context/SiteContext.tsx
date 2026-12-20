import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiRequest } from '../lib/api';
import { DEFAULT_SETTINGS } from '../lib/defaults';
import { fetchSiteSettings } from '../lib/dataService';
import type { ProfileRecord, SiteSettings } from '../lib/types';

interface AuthStatusResponse {
  databaseConfigured: boolean;
  needsInitialSetup: boolean;
  user: ProfileRecord | null;
}

interface RegisterAdminInput {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  invitationToken?: string;
}

interface RegisterAdminResult {
  mode: 'initial-setup' | 'invited';
  message: string;
  user: ProfileRecord;
}

interface SiteContextValue {
  settings: SiteSettings;
  refreshSettings: () => Promise<void>;
  user: ProfileRecord | null;
  profile: ProfileRecord | null;
  authReady: boolean;
  isConfigured: boolean;
  needsInitialSetup: boolean;
  isAdmin: boolean;
  authError: string | null;
  refreshAuth: () => Promise<void>;
  signInWithEmail: (
    email: string,
    password: string,
    rememberSession: boolean
  ) => Promise<ProfileRecord>;
  registerAdmin: (input: RegisterAdminInput) => Promise<RegisterAdminResult>;
  resetPassword: (email: string) => Promise<string>;
  confirmPasswordReset: (token: string, newPassword: string) => Promise<string>;
  logout: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue>({
  settings: DEFAULT_SETTINGS,
  refreshSettings: async () => {},
  user: null,
  profile: null,
  authReady: false,
  isConfigured: false,
  needsInitialSetup: false,
  isAdmin: false,
  authError: null,
  refreshAuth: async () => {},
  signInWithEmail: async () => {
    throw new Error('Authentication context not initialized.');
  },
  registerAdmin: async () => {
    throw new Error('Authentication context not initialized.');
  },
  resetPassword: async () => '',
  confirmPasswordReset: async () => '',
  logout: async () => {},
});

export function SiteProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [user, setUser] = useState<ProfileRecord | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);
  const [needsInitialSetup, setNeedsInitialSetup] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const isAdmin = Boolean(user && user.isActive && user.role === 'admin');

  const refreshSettings = async () => {
    const remote = await fetchSiteSettings();
    if (remote) {
      setSettings({ ...DEFAULT_SETTINGS, ...remote });
    }
  };

  const refreshAuth = async () => {
    try {
      const status = await apiRequest<AuthStatusResponse>('/api/auth/status');
      setIsConfigured(Boolean(status.databaseConfigured));
      setNeedsInitialSetup(Boolean(status.needsInitialSetup));
      setUser(status.user && status.user.role === 'admin' && status.user.isActive ? status.user : null);
      setAuthError(null);
    } catch {
      setUser(null);
      setIsConfigured(false);
      setNeedsInitialSetup(false);
    } finally {
      setAuthReady(true);
    }
  };

  useEffect(() => {
    void refreshSettings();
    void refreshAuth();
  }, []);

  const signInWithEmail = async (
    email: string,
    password: string,
    rememberSession: boolean
  ): Promise<ProfileRecord> => {
    setAuthError(null);
    const res = await apiRequest<{ user: ProfileRecord }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: email.trim(),
        password,
        rememberMe: rememberSession,
      }),
    });
    if (!res.user || !res.user.isActive || res.user.role !== 'admin') {
      setUser(null);
      throw new Error('Access denied. Authorized administrator account required.');
    }
    setUser(res.user);
    setNeedsInitialSetup(false);
    setIsConfigured(true);
    return res.user;
  };

  const registerAdmin = async (input: RegisterAdminInput): Promise<RegisterAdminResult> => {
    const res = await apiRequest<RegisterAdminResult>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: input.fullName.trim(),
        email: input.email.trim(),
        password: input.password,
        confirmPassword: input.confirmPassword,
        invitationToken: (input.invitationToken || '').trim(),
      }),
    });
    // Registration does not auto-login; refresh status so setup locks cleanly in UI
    setNeedsInitialSetup(false);
    return res;
  };

  const resetPassword = async (email: string): Promise<string> => {
    const res = await apiRequest<{ message: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim() }),
    });
    return res.message;
  };

  const confirmPasswordReset = async (token: string, newPassword: string): Promise<string> => {
    const res = await apiRequest<{ message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token: token.trim(), newPassword }),
    });
    setUser(null);
    return res.message;
  };

  const logout = async (): Promise<void> => {
    setUser(null);
    setAuthError(null);
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network error during logout cleanup
    }
  };

  return (
    <SiteContext.Provider
      value={{
        settings,
        refreshSettings,
        user,
        profile: user,
        authReady,
        isConfigured,
        needsInitialSetup,
        isAdmin,
        authError,
        refreshAuth,
        signInWithEmail,
        registerAdmin,
        resetPassword,
        confirmPasswordReset,
        logout,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
