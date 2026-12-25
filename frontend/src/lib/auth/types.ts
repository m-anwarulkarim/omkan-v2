export type UserRole = "customer" | "seller" | "rider" | "admin" | "super_admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  roles: UserRole[];
  avatar_url: string | null;
}

export interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface AuthActions {
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

export type AuthContextValue = AuthState & AuthActions;
