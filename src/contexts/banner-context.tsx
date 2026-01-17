
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface BannerContent {
  headline: string;
  collapsedText: string;
  expandedText: string;
}

const initialBannerContent: BannerContent = {
  headline: '',
  collapsedText: '',
  expandedText: '',
};

interface BannerContextType {
  bannerContent: BannerContent;
  isLoading: boolean;
  setBannerContent: (content: BannerContent) => void;
}

const BannerContext = createContext<BannerContextType | undefined>(undefined);

export function BannerProvider({ children }: { children: ReactNode }) {
  const [bannerContent, setBannerContent] = useState<BannerContent>(initialBannerContent);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchBannerContent() {
      setIsLoading(true);
      try {
        const response = await fetch('/api/settings');
        if (response.ok) {
          const settings = await response.json();
          if (settings.banner) {
            setBannerContent(settings.banner);
          }
        }
      } catch (error) {
        console.error('Failed to fetch banner content:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchBannerContent();
  }, []);


  return (
    <BannerContext.Provider value={{ bannerContent, isLoading, setBannerContent }}>
      {children}
    </BannerContext.Provider>
  );
}

export function useBanner() {
  const context = useContext(BannerContext);
  if (context === undefined) {
    throw new Error('useBanner must be used within a BannerProvider');
  }
  return context;
}
