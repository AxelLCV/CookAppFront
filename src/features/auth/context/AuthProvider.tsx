import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/config/client';
import { setLanguage } from '@/i18n';
import * as authApi from '../api/auth';
import type { AuthResponse, User } from '../types/auth';
import { getToken, removeToken, saveToken } from '../utils/token';
import { getCachedUser, removeCachedUser, saveCachedUser } from '../utils/userCache';
import { AuthContext } from './AuthContext';

/** The app speaks the language of the account. */
async function followLanguage({ languageId }: User) {
  if (languageId === undefined) return;
  try {
    const language = (await authApi.getLanguages()).find((item) => item.id === languageId);
    if (language) setLanguage(language.code);
  } catch {
    // Without the list, the app stays in the language of the phone.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const show = useCallback(async (next: User) => {
    await saveCachedUser(next);
    await followLanguage(next);
    setUser(next);
  }, []);

  const forget = useCallback(async () => {
    await Promise.all([removeToken(), removeCachedUser()]);
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const refreshUser = useCallback(async () => {
    await show(await authApi.getCurrentUser());
  }, [show]);

  useEffect(() => {
    const restore = async () => {
      if (!(await getToken())) return;
      const cached = await getCachedUser();
      if (cached) setUser(cached);
      try {
        await refreshUser();
      } catch (error) {
        // Only a rejected token signs the user out. Any other failure, most
        // often no network, keeps the session.
        if (error instanceof ApiError && error.status === 401) await forget();
      }
    };
    restore().finally(() => setIsLoading(false));
  }, [refreshUser, forget]);

  const replaceSession = async ({ token, user: basic }: AuthResponse) => {
    await saveToken(token);
    // The full profile, or else what came with the token.
    await show(await authApi.getCurrentUser().catch(() => basic));
  };

  const logout = async () => {
    await authApi.logout().catch(() => {});
    await forget();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isAdmin: user?.roles?.includes('ADMIN') ?? false,
        isLoading,
        login: async (credentials) => replaceSession(await authApi.login(credentials)),
        register: async (data) => replaceSession(await authApi.register(data)),
        logout,
        refreshUser,
        replaceSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
