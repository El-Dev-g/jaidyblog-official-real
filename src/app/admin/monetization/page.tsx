

'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BadgeDollarSign, Lock, CreditCard, TrendingUp } from 'lucide-react';
import Link from 'next/link';

const monetizationOptions = [
  {
    id: 'my-earnings',
    title: 'My Earnings',
    description: 'Track your revenue from all sources, including paid content and affiliate links.',
    icon: TrendingUp,
    href: "/admin/monetization/my-earnings",
  },
  {
    id: 'memberships',
    title: 'Memberships & Subscriptions',
    description: 'Create exclusive content for paying members. Connect with Stripe to get started.',
    icon: CreditCard,
    href: "/admin/integrations",
    integrationId: 'stripe',
  },
  {
    id: 'ads',
    title: 'Advertising Revenue',
    description: 'Display ads on your blog. Connect with a provider like Google AdSense.',
    icon: BadgeDollarSign,
    href: "/admin/integrations",
    integrationId: 'advertising',
  },
  {
    id: 'paywall',
    title: 'Content Paywall',
    description: 'Require readers to pay for specific articles after viewing a certain number of free posts.',
    icon: Lock,
    href: "/admin/paywall",
    integrationId: 'paywall-feature'
  },
];

export default function MonetizationPage() {
  return (
    <div className="space-y-8">
       <Card>
        <CardHeader>
          <CardTitle>Monetization</CardTitle>
          <CardDescription>
            Explore different ways to generate revenue from your content.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {monetizationOptions.map((option) => (
          <Card key={option.id} className="flex flex-col">
            <CardHeader className="flex-row items-start gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 flex items-center justify-center bg-secondary rounded-lg">
                  <option.icon className="w-6 h-6 text-secondary-foreground" />
                </div>
              </div>
              <div className="flex-1">
                <CardTitle className="text-lg">{option.title}</CardTitle>
                <CardDescription className="mt-1">{option.description}</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex-grow flex items-end justify-between">
                <Button asChild variant="outline" size="sm">
                  <Link href={option.href}>
                    {option.id === 'my-earnings' ? 'View Earnings' : option.id === 'paywall' ? 'Configure' : 'Manage Integration'}
                  </Link>
                </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
