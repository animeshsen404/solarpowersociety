import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase.ts';

export interface SqlUser {
  id: number;
  uid: string;
  memberId: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  sponsorId: string;
  rank: string;
  isActive: number;
  createdAt: string;
}

export interface SqlBankingDetails {
  id?: number;
  userId?: number;
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountType: string;
  branchName?: string;
  upiId?: string;
  usdtBep20Address?: string;
  panNumber?: string;
  isVerified?: number;
}

interface AuthContextType {
  firebaseUser: User | null;
  sqlUser: SqlUser | null;
  bankingDetails: SqlBankingDetails | null;
  token: string | null;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  saveBankingDetails: (details: SqlBankingDetails) => Promise<{ success: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [sqlUser, setSqlUser] = useState<SqlUser | null>(null);
  const [bankingDetails, setBankingDetails] = useState<SqlBankingDetails | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Sync user profile with PostgreSQL backend
  const syncWithDatabase = async (fbUser: User, idToken: string) => {
    try {
      const response = await fetch('/api/auth/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          fullName: fbUser.displayName || 'Solar Member',
          phone: fbUser.phoneNumber || '',
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          setSqlUser(result.data.user);
          setBankingDetails(result.data.banking || null);
        }
      }
    } catch (err) {
      console.error('Database user sync failed:', err);
    }
  };

  const refreshProfile = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/user/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setSqlUser(data.user);
          setBankingDetails(data.banking);
        }
      }
    } catch (err) {
      console.error('Error refreshing profile:', err);
    }
  };

  const saveBankingDetails = async (details: SqlBankingDetails) => {
    if (!token) {
      return { success: false, message: 'You must be logged in to save banking details.' };
    }

    try {
      const res = await fetch('/api/user/banking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(details),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setBankingDetails(data.banking);
        return { success: true, message: data.message || 'Banking details saved successfully.' };
      } else {
        return { success: false, message: data.error || 'Failed to update banking details in database.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while saving banking details.' };
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const idToken = await user.getIdToken();
          setToken(idToken);
          await syncWithDatabase(user, idToken);
        } catch (error) {
          console.error('Error getting Firebase token:', error);
        }
      } else {
        setToken(null);
        setSqlUser(null);
        setBankingDetails(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, googleAuthProvider);
      const idToken = await result.user.getIdToken();
      setToken(idToken);
      await syncWithDatabase(result.user, idToken);
    } catch (error: any) {
      console.error('Sign-in error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setFirebaseUser(null);
      setSqlUser(null);
      setBankingDetails(null);
      setToken(null);
    } catch (error) {
      console.error('Sign-out error:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        sqlUser,
        bankingDetails,
        token,
        loading,
        loginWithGoogle,
        logout,
        refreshProfile,
        saveBankingDetails,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
