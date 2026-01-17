'use client';

import { useState } from 'react';
import { useCookieConsent } from '@/contexts/cookie-consent-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Cookie, Settings, X } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function CookieConsentBanner() {
  const { showBanner, preferences, acceptAll, rejectAll, savePreferences } = useCookieConsent();
  const [showSettings, setShowSettings] = useState(false);
  const [localPrefs, setLocalPrefs] = useState(preferences);

  if (!showBanner) return null;

  const handleSavePreferences = () => {
    savePreferences(localPrefs);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center bg-black/50 backdrop-blur-sm">
      <Card className="w-full max-w-lg shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Cookie className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg font-headline">Cookie Preferences</CardTitle>
          </div>
          <CardDescription>
            We use cookies to enhance your browsing experience, serve personalized ads or content, and analyze our traffic.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {!showSettings ? (
            <p className="text-sm text-muted-foreground">
              By clicking "Accept All", you consent to our use of cookies. Read our{' '}
              <Link href="/privacy" className="underline hover:text-primary">Privacy Policy</Link>
              {' '}for more information.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b">
                <div className="space-y-0.5">
                  <Label className="font-medium">Necessary Cookies</Label>
                  <p className="text-xs text-muted-foreground">Required for the website to function properly.</p>
                </div>
                <Switch checked disabled />
              </div>

              <div className="flex items-center justify-between py-2 border-b">
                <div className="space-y-0.5">
                  <Label className="font-medium">Analytics Cookies</Label>
                  <p className="text-xs text-muted-foreground">Help us understand how visitors interact with our website.</p>
                </div>
                <Switch
                  checked={localPrefs.analytics}
                  onCheckedChange={(checked) => setLocalPrefs({ ...localPrefs, analytics: checked })}
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b">
                <div className="space-y-0.5">
                  <Label className="font-medium">Marketing Cookies</Label>
                  <p className="text-xs text-muted-foreground">Used to deliver personalized advertisements.</p>
                </div>
                <Switch
                  checked={localPrefs.marketing}
                  onCheckedChange={(checked) => setLocalPrefs({ ...localPrefs, marketing: checked })}
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div className="space-y-0.5">
                  <Label className="font-medium">Functional Cookies</Label>
                  <p className="text-xs text-muted-foreground">Enable enhanced functionality and personalization.</p>
                </div>
                <Switch
                  checked={localPrefs.functional}
                  onCheckedChange={(checked) => setLocalPrefs({ ...localPrefs, functional: checked })}
                />
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-col gap-2 sm:flex-row">
          {!showSettings ? (
            <>
              <Button variant="outline" className="w-full sm:w-auto" onClick={() => setShowSettings(true)}>
                <Settings className="mr-2 h-4 w-4" />
                Customize
              </Button>
              <Button variant="outline" className="w-full sm:w-auto" onClick={rejectAll}>
                Reject All
              </Button>
              <Button className="w-full sm:w-auto" onClick={acceptAll}>
                Accept All
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" className="w-full sm:w-auto" onClick={() => setShowSettings(false)}>
                Back
              </Button>
              <Button className="w-full sm:w-auto" onClick={handleSavePreferences}>
                Save Preferences
              </Button>
            </>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
