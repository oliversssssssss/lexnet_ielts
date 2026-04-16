export type AuthUser = {
  id: string;
  email: string;
  displayName?: string | null;
};

export type AuthMode = 'mock-owner';

export type AuthSession = {
  mode: AuthMode;
  user: AuthUser;
  expiresAt: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type CurrentUserContext = {
  mode: AuthMode;
  user: AuthUser;
};
