import { type User } from "@shared/schema";

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export const getAuthState = (): AuthState => {
  const storedUser = localStorage.getItem('user');
  return {
    user: storedUser ? JSON.parse(storedUser) : null,
    isAuthenticated: !!storedUser,
  };
};

export const setAuthState = (user: User) => {
  localStorage.setItem('user', JSON.stringify(user));
};

export const clearAuthState = () => {
  localStorage.removeItem('user');
};
