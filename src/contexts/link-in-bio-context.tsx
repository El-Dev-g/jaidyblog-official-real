
'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface BioLink {
  id: string;
  title: string;
  url: string;
  icon?: string;
}

export type BioLayout = 'stack' | 'grid' | 'featured';
export type DomainStatus = 'unconfigured' | 'pending' | 'active' | 'error';

export interface LinkInBioData {
  avatarUrl: string;
  name: string;
  description: string;
  links: BioLink[];
  layout: BioLayout;
  domain?: string;
  domainStatus?: DomainStatus;
}

const initialLinkInBioData: LinkInBioData = {
  avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw2fHxwZXJzb24lMjBwb3J0cmFpdHxlbnwwfHx8fDE3NjE1NDUzOTl8MA&ixlib=rb-4.1.0&q=80&w=1080',
  name: 'Alex Johnson',
  description: 'Writer, designer, and tech enthusiast. Welcome to my corner of the internet.',
  links: [
    { id: '1', title: 'My Latest Blog Post', url: '#', icon: 'Link' },
    { id: '2', title: 'Follow me on Twitter', url: '#', icon: 'Twitter' },
    { id: '3', title: 'Portfolio Website', url: '#', icon: 'Smile' },
    { id: '4', title: 'Side Project Showcase', url: '#', icon: 'Github' },
    { id: '5', title: 'Book a Consultation', url: '#', icon: 'Youtube' },
  ],
  layout: 'stack',
  domain: '',
  domainStatus: 'unconfigured',
};

interface LinkInBioContextType {
  data: LinkInBioData;
  setData: React.Dispatch<React.SetStateAction<LinkInBioData>>;
}

const LinkInBioContext = createContext<LinkInBioContextType | undefined>(undefined);

export function LinkInBioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<LinkInBioData>(initialLinkInBioData);

  return (
    <LinkInBioContext.Provider value={{ data, setData }}>
      {children}
    </LinkInBioContext.Provider>
  );
}

export function useLinkInBio() {
  const context = useContext(LinkInBioContext);
  if (context === undefined) {
    throw new Error('useLinkInBio must be used within a LinkInBioProvider');
  }
  return context;
}
