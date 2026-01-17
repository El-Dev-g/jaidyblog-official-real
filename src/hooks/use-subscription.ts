
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';

export function useSubscription() {
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [isPremium, setIsPremium] = useState(false);
  const checkedRef = useRef(false);

  const checkPremiumStatus = useCallback(async (retry = true) => {
    try {
      const res = await fetch('/api/subscriptions/user-subscription', {
        credentials: 'include',
      });
      if (!res.ok) {
        if (res.status === 401 && retry) {
          // Retry once after a short delay in case of auth race condition
          await new Promise(resolve => setTimeout(resolve, 500));
          return checkPremiumStatus(false);
        }
        setIsPremium(false);
        return;
      }
      const data = await res.json();
      if (data.status) {
        const status = data.status.toLowerCase();
        setIsPremium(status === 'active' || status === 'cancelling');
      } else {
        setIsPremium(false);
      }
    } catch {
      setIsPremium(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event: AuthChangeEvent, newSession: Session | null) => {
        setSession(newSession);
        if (newSession?.user) {
          checkPremiumStatus();
        } else {
          setIsPremium(false);
          setIsLoading(false);
        }
      }
    );

    // Get initial session
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      setSession(initialSession);
      if (initialSession?.user && !checkedRef.current) {
        checkedRef.current = true;
        checkPremiumStatus();
      } else if (!initialSession) {
        setIsLoading(false);
      }
    });

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, [supabase.auth, checkPremiumStatus]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
  }, [supabase.auth]);
  
  const isAuthenticated = !!session;

  return { isAuthenticated, isLoading, logout, user: session?.user ?? null, isPremium };
}
