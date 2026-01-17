
'use client';

import { PublicPage } from '@/components/blog/public-page';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function TermsPage() {
  const [content, setContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const defaultContent = `By accessing the website at Jaidyblog, you are agreeing to be bound by these terms of service, all applicable laws and regulations, and agree that you are responsible for compliance with any applicable local laws.

Permission is granted to temporarily download one copy of the materials (information or software) on Jaidyblog's website for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title.

The materials on Jaidyblog's website are provided on an 'as is' basis. Jaidyblog makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.`;

  useEffect(() => {
    async function fetchContent() {
      try {
        const response = await fetch('/api/static-pages');
        if (response.ok) {
          const data = await response.json();
          setContent(data.terms || defaultContent);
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
      <PublicPage title="Terms of Service">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PublicPage>
    );
  }

  return (
    <PublicPage title="Terms of Service">
      {content?.split('\n\n').map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </PublicPage>
  );
}
