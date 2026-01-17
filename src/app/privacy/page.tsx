
'use client';

import { PublicPage } from '@/components/blog/public-page';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function PrivacyPage() {
  const [content, setContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const defaultContent = `Your privacy is important to us. It is Jaidyblog's policy to respect your privacy regarding any information we may collect from you across our website.

We only ask for personal information when we truly need it to provide a service to you. We collect it by fair and lawful means, with your knowledge and consent. We also let you know why we're collecting it and how it will be used.

We only retain collected information for as long as necessary to provide you with your requested service. What data we store, we'll protect within commercially acceptable means to prevent loss and theft, as well as unauthorized access, disclosure, copying, use or modification.

We don't share any personally identifying information publicly or with third-parties, except when required to by law.`;

  useEffect(() => {
    async function fetchContent() {
      try {
        const response = await fetch('/api/static-pages');
        if (response.ok) {
          const data = await response.json();
          setContent(data.privacy || defaultContent);
        } else {
          setContent(defaultContent);
        }
      } catch {
        setContent(defaultContent);
      } finally {
        setIsLoading(false);
      }
    }
    fetchContent();
  }, []);

  if (isLoading) {
    return (
      <PublicPage title="Privacy Policy">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PublicPage>
    );
  }

  return (
    <PublicPage title="Privacy Policy">
      {content?.split('\n\n').map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </PublicPage>
  );
}
