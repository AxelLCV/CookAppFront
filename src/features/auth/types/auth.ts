export type User = {
  id: string;
  username: string;
  roles?: string[];
  // Known once the full profile has been loaded.
  email?: string;
  languageId?: number;
  avatar?: string | null;
};

export type LoginCredentials = { email: string; password: string };
export type RegisterData = { email: string; password: string; username: string; languageId?: number };
export type AuthResponse = { user: User; token: string };

export type UpdateProfileInput = {
  username?: string;
  languageId?: number;
  email?: string;
  currentPassword?: string;
  avatar?: string | null;
};

export type Language = { id: number; code: string; nativeName: string };

/** A device where the account is open. */
export type Session = { id: string; deviceName: string | null; userAgent?: string | null; lastUsedAt?: string; createdAt: string; isCurrent: boolean };

export type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  /** After a change of profile or of password. */
  refreshUser: () => Promise<void>;
  replaceSession: (response: AuthResponse) => Promise<void>;
};
