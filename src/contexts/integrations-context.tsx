
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { LucideIcon } from 'lucide-react';

export interface IntegrationCredentials {
  [key: string]: string;
}

export interface Integration {
  id: 'twitter' | 'facebook' | 'mailchimp' | 'google-analytics' | 'advertising' | 'gen-ai-prompts' | 'stripe' | 'hotjar' | 'instagram' | 'linkedin' | 'convertkit' | 'seo-tools' | 'buffer' | 'zapier';
  name: string;
  description: string;
  icon: string;
  category: 'Social Media' | 'Email Marketing' | 'Analytics' | 'Monetization' | 'AI Tools' | 'Marketing';
  installed: boolean;
  connected: boolean;
  enabled: boolean;
  credentials?: IntegrationCredentials;
}

interface IntegrationsContextType {
  integrations: Integration[];
  initialIntegrations: Integration[];
  updateIntegration: (id: Integration['id'], updates: Partial<Integration>, credentials?: IntegrationCredentials) => void;
  getIntegration: (id: Integration['id']) => Integration | undefined;
  getCredentials: (id: Integration['id']) => IntegrationCredentials | undefined;
}

const IntegrationsContext = createContext<IntegrationsContextType | undefined>(undefined);

export function IntegrationsProvider({ children }: { children: ReactNode }) {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [initialIntegrations, setInitialIntegrations] = useState<Integration[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchIntegrations() {
      try {
        const response = await fetch('/api/integrations');
        if (!response.ok) {
          throw new Error('Failed to fetch integrations');
        }
        const data = await response.json();
        setIntegrations(data);
        setInitialIntegrations(JSON.parse(JSON.stringify(data)));
      } catch (error) {
        console.error(error);
        setIntegrations([]);
        setInitialIntegrations([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchIntegrations();
  }, []);
  
  const updateIntegration = async (id: Integration['id'], updates: Partial<Integration>, credentials?: IntegrationCredentials) => {
    const currentIntegration = integrations.find(i => i.id === id);
    if (!currentIntegration) return;

    const updatedIntegration = { ...currentIntegration, ...updates };
    if (credentials) {
      updatedIntegration.credentials = credentials;
    }
    
    const optimisticState = integrations.map(int => 
      int.id === id ? updatedIntegration : int
    );
    setIntegrations(optimisticState);

    try {
       await fetch(`/api/integrations/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...updates, credentials }),
      });
    } catch (error) {
      console.error("Failed to update integration:", error);
      setIntegrations(integrations);
    }
  };
  
  const getIntegration = (id: Integration['id']) => {
    return integrations.find(i => i.id === id);
  }

  const getCredentials = (id: Integration['id']) => {
    const integration = integrations.find(i => i.id === id);
    return integration?.credentials;
  }

  if (isLoading) {
    return null;
  }

  return (
    <IntegrationsContext.Provider value={{ integrations, initialIntegrations, updateIntegration, getIntegration, getCredentials }}>
      {children}
    </IntegrationsContext.Provider>
  );
}

export function useIntegrations() {
  const context = useContext(IntegrationsContext);
  if (context === undefined) {
    throw new Error('useIntegrations must be used within an IntegrationsProvider');
  }
  return context;
}
