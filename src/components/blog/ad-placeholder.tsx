
'use client';

import { useIntegrations } from '@/contexts/integrations-context';
import { BadgeDollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    adsbygoogle: any[];
  }
}

export function AdPlaceholder() {
  const { getIntegration, getCredentials } = useIntegrations();
  const adIntegration = getIntegration('advertising');
  const credentials = getCredentials('advertising');
  const adRef = useRef<HTMLModElement>(null);
  const isAdLoaded = useRef(false);

  const isConnected = adIntegration?.connected && credentials;
  const providerName = adIntegration?.name || 'Advertisement';

  useEffect(() => {
    if (!isConnected || isAdLoaded.current) return;

    if (providerName === 'Google AdSense' && credentials?.publisherId) {
      const existingScript = document.querySelector('script[src*="pagead2.googlesyndication.com"]');
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${credentials.publisherId}`;
        script.async = true;
        script.crossOrigin = 'anonymous';
        document.head.appendChild(script);
      }

      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        isAdLoaded.current = true;
      } catch (e) {
        console.error('AdSense error:', e);
      }
    }
  }, [isConnected, providerName, credentials]);

  if (isConnected && providerName === 'Google AdSense' && credentials?.publisherId) {
    return (
      <div className="my-8 flex items-center justify-center">
        <ins
          ref={adRef}
          className="adsbygoogle"
          style={{ display: 'block', width: '728px', height: '90px', maxWidth: '100%' }}
          data-ad-client={credentials.publisherId}
          data-ad-slot="auto"
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  if (isConnected && providerName === 'Carbon Ads' && credentials?.zoneId && credentials?.serveId) {
    return (
      <div className="my-8 flex items-center justify-center">
        <script
          async
          type="text/javascript"
          src={`//cdn.carbonads.com/carbon.js?serve=${credentials.serveId}&placement=${credentials.zoneId}`}
          id="_carbonads_js"
        />
      </div>
    );
  }

  if (isConnected && providerName === 'Mediavine' && credentials?.siteId) {
    return (
      <div className="my-8 flex items-center justify-center">
        <div data-mediavine-ad data-mediavine-site={credentials.siteId} />
      </div>
    );
  }

  if (isConnected && providerName === 'Ezoic' && credentials?.appId) {
    return (
      <div className="my-8 flex items-center justify-center">
        <div id={`ezoic-pub-ad-placeholder-${credentials.appId}`} />
      </div>
    );
  }

  return (
    <div className="my-8 flex items-center justify-center">
      <div
        className={cn(
          'flex h-[90px] w-[728px] max-w-full items-center justify-center rounded-lg border bg-muted/50'
        )}
      >
        <div className="text-center text-muted-foreground">
          <BadgeDollarSign className="mx-auto mb-1 h-6 w-6" />
          <p className="text-sm font-semibold">{providerName} Slot</p>
          <p className="text-xs">728x90</p>
        </div>
      </div>
    </div>
  );
}
