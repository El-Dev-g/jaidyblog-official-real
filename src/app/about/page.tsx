
'use client';

import { PublicPage } from '@/components/blog/public-page';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function AboutPage() {
  const [content, setContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const currentYear = new Date().getFullYear();

  const defaultContent = `Welcome to Jaidyblog! We are a passionate team dedicated to bringing you the latest and greatest content on the web. Our mission is to provide insightful articles, tutorials, and stories that inspire and inform our readers.

Founded in ${currentYear}, Jaidyblog has grown from a small blog into a bustling platform for writers and readers alike. We believe in the power of words to connect, educate, and entertain.

Thank you for being a part of our community.`;

  useEffect(() => {
    async function fetchContent() {
      try {
        const response = await fetch('/api/static-pages');
        if (response.ok) {
          const data = await response.json();
          setContent(data.about || defaultContent);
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
      <PublicPage title="About Us">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PublicPage>
    );
  }

  return (
    <PublicPage title="About Us">
      {content?.split('\n\n').map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </PublicPage>
  );
}
