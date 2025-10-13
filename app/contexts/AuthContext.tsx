import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authService, AuthUser } from '../utils/authService';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isPro: boolean;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  signUp: (email: string, password: string, displayName?: string) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPro, setIsPro] = useState(false);

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged(async (authUser) => {
      setUser(authUser);
      
      // Check pro status when user changes
      if (authUser) {
        const proStatus = await authService.isPro();
        setIsPro(proStatus);
      } else {
        setIsPro(false);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signIn = async (email: string, password: string): Promise<AuthUser> => {
    const user = await authService.signIn(email, password);
    // Pro status will be updated via the auth state change listener
    return user;
  };

  const signUp = async (email: string, password: string, displayName?: string): Promise<AuthUser> => {
    const user = await authService.signUp(email, password, displayName);
    // Pro status will be updated via the auth state change listener
    return user;
  };

  const signOut = async (): Promise<void> => {
    await authService.signOut();
    setIsPro(false);
  };

  const resetPassword = async (email: string): Promise<void> => {
    await authService.resetPassword(email);
  };

  const updatePassword = async (currentPassword: string, newPassword: string): Promise<void> => {
    await authService.updatePassword(currentPassword, newPassword);
  };

  const refreshUser = async (): Promise<void> => {
    await authService.refreshUser();
    // Re-check pro status after refresh
    if (user) {
      const proStatus = await authService.isPro();
      setIsPro(proStatus);
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    isPro,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
