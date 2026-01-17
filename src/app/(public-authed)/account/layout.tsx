
import { PublicHeader } from '@/components/blog/public-header';
import { PublicFooter } from '@/components/blog/public-footer';
import type { ReactNode } from 'react';
import { ExpandableBanner } from '@/components/expandable-banner';

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background text-foreground">
      <ExpandableBanner />
      <PublicHeader />
      <main className="w-full py-12">
        <div className="max-w-4xl mx-auto px-4 lg:px-6">
            {children}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
