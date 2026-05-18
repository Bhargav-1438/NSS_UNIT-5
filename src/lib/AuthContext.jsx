import React, { createContext, useState, useContext, useEffect } from 'react';
import { supabase } from '@/api/supabaseClient';
import { getSession as getVolunteerSession, loginAsVolunteer as setVolunteerSession, logout as clearVolunteerSession } from '@/lib/portalAuth';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    // Check Supabase Auth (Admin)
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setUser(session.user);
        setRole('admin');
      } else {
        // Fallback to Volunteer session
        const vSession = getVolunteerSession();
        if (vSession && vSession.role === 'volunteer') {
          setUser({
            rollNumber: vSession.rollNumber,
            id: vSession.volunteerId,
            name: vSession.name
          });
          setRole('volunteer');
        } else {
          setUser(null);
          setRole(null);
        }
      }
      setIsLoadingAuth(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setUser(session.user);
        setRole('admin');
      } else {
        // Keep volunteer session if it exists, otherwise clear
        const vSession = getVolunteerSession();
        if (vSession && vSession.role === 'volunteer') {
          setUser({
            rollNumber: vSession.rollNumber,
            id: vSession.volunteerId,
            name: vSession.name
          });
          setRole('volunteer');
        } else {
          setUser(null);
          setRole(null);
        }
      }
      setIsLoadingAuth(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const loginAsAdmin = async (email, password) => {
    setIsLoadingAuth(true);
    setAuthError(null);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
      setIsLoadingAuth(false);
      return false;
    }
    return true;
  };

  const loginAsVolunteer = async (rollNumber) => {
    setIsLoadingAuth(true);
    setAuthError(null);
    const { data, error } = await supabase.from('volunteers').select('*').eq('roll_number', rollNumber.trim().toUpperCase()).single();
    
    if (error || !data) {
      setAuthError('Invalid Roll Number. Please try again.');
      setIsLoadingAuth(false);
      return false;
    }

    if (data.status === 'removed') {
      setAuthError('This account is no longer active.');
      setIsLoadingAuth(false);
      return false;
    }

    setVolunteerSession(data.roll_number, data.id, data.name);
    setUser({
      rollNumber: data.roll_number,
      id: data.id,
      name: data.name
    });
    setRole('volunteer');
    setIsLoadingAuth(false);
    return true;
  };

  const logout = async () => {
    if (role === 'admin') {
      await supabase.auth.signOut();
    }
    clearVolunteerSession();
    setUser(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      role,
      isAuthenticated: !!user,
      isLoadingAuth,
      authError,
      setAuthError,
      loginAsAdmin,
      loginAsVolunteer,
      logout
    }}>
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
