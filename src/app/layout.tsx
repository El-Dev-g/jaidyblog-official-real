import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import { IntegrationsProvider } from '@/contexts/integrations-context';
import { BannerProvider } from '@/contexts/banner-context';
import { LinkInBioProvider } from '@/contexts/link-in-bio-context';
import { CookieConsentProvider } from '@/contexts/cookie-consent-context';
import { VisualEditsMessenger } from "orchids-visual-edits";
import ErrorReporter from "@/components/ErrorReporter";
import Script from "next/script";
import { ThirdPartyScripts } from '@/components/integrations/third-party-scripts';
import { CookieConsentBanner } from '@/components/cookie-consent-banner';

export const metadata: Metadata = {
  title: 'Jaidyblog',
  description: 'Your source for in-depth analysis and untold stories.',
  manifest: '/manifest.json',
  themeColor: '#0a0a0a',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Jaidyblog',
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
return (
      <html lang="en">
        <head>
          <link rel="apple-touch-icon" href="/icons/icon-192x192.svg" />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="mobile-web-app-capable" content="yes" />
        </head>
        <body className="antialiased">
          <Script
            id="pwa-service-worker"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                if ('serviceWorker' in navigator) {
                  window.addEventListener('load', function() {
                    navigator.serviceWorker.register('/sw.js').then(function(registration) {
                      console.log('SW registered: ', registration);
                    }).catch(function(error) {
                      console.log('SW registration failed: ', error);
                    });
                  });
                }
              `,
            }}
          />
          <Script
          id="orchids-browser-logs"
          src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/scripts/orchids-browser-logs.js"
          strategy="afterInteractive"
          data-orchids-project-id="f74325c4-db4f-4b1d-95e0-789f45566353"
        />
        <ErrorReporter />
        <Script
          src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/scripts//route-messenger.js"
          strategy="afterInteractive"
          data-target-origin="*"
          data-message-type="ROUTE_CHANGE"
          data-include-search-params="true"
          data-only-in-iframe="true"
          data-debug="true"
          data-custom-data='{"appName": "YourApp", "version": "1.0.0", "greeting": "hi"}'
        />

<IntegrationsProvider>
            <ThirdPartyScripts />
            <BannerProvider>
              <LinkInBioProvider>
                <CookieConsentProvider>
                  <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
                    <div className="flex min-h-screen flex-col">
                      {children}
                    </div>
                    <CookieConsentBanner />
                    <Toaster />
                  </ThemeProvider>
                </CookieConsentProvider>
              </LinkInBioProvider>
            </BannerProvider>
          </IntegrationsProvider>
        <VisualEditsMessenger />
      </body>
    </html>
  );
}