import type { ReactNode } from 'react';
import { PublicHeader } from '@/components/blog/public-header';
import { PublicFooter } from '@/components/blog/public-footer';
import { ExpandableBanner } from '@/components/expandable-banner';

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <ExpandableBanner />
      <PublicHeader />
      <div className="flex-1">{children}</div>
      <PublicFooter />
    </>
  );
}
