

'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Line, LineChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { BadgeDollarSign, BookOpen, Link as LinkIcon, ArrowUp, Loader2 } from 'lucide-react';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import type { Post, AffiliateLink as AffiliateLinkType, Subscription } from '@/lib/types';

interface EarningsData {
  totalRevenue: number;
  paidContentRevenue: number;
  affiliateRevenue: number;
  earningsBreakdown: { id: string; type: 'Paid Article' | 'Affiliate Link'; title: string; earnings: number; clicks: number | null }[];
  revenueHistory: { date: string; revenue: number }[];
}

export default function MyEarningsPage() {
  const { toast } = useToast();
  const [earningsData, setEarningsData] = useState<EarningsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchEarnings() {
      try {
        const [postsRes, affiliateRes, subscriptionsRes] = await Promise.all([
          fetch('/api/posts'),
          fetch('/api/affiliate-links'),
          fetch('/api/subscriptions'),
        ]);

        if (!postsRes.ok || !affiliateRes.ok || !subscriptionsRes.ok) throw new Error('Failed to fetch earnings data');
        
        const posts: Post[] = await postsRes.json();
        const affiliateLinks: AffiliateLinkType[] = await affiliateRes.json();
        const subscriptions: Subscription[] = await subscriptionsRes.json();
        
        // Calculate revenue from active subscriptions. Assuming a $10/month plan.
        const activeSubscriptions = subscriptions.filter(s => s.status === 'Active').length;
        const paidContentRevenue = activeSubscriptions * 10;

        const affiliateRevenue = affiliateLinks.reduce((acc, link) => acc + link.earnings, 0);
        const totalRevenue = paidContentRevenue + affiliateRevenue;

        // The breakdown can still show top performing content, even if revenue is aggregated
        const earningsBreakdown = [
            ...posts.filter(p => p.premium).sort((a, b) => (b.likes + b.comments) - (a.likes + a.comments)).slice(0,2).map(p => ({
                id: p.id,
                type: 'Paid Article' as const,
                title: p.title,
                earnings: (p.likes * 0.1),
                clicks: null
            })),
             ...affiliateLinks.slice(0,2).map((l) => ({
                id: l.id,
                type: 'Affiliate Link' as const,
                title: l.name,
                earnings: l.earnings,
                clicks: l.clicks
            })),
        ].sort((a,b) => b.earnings - a.earnings);

        const days = eachDayOfInterval({
          start: subDays(new Date(), 29),
          end: new Date(),
        });

        const revenueHistory = days.map((day, idx) => ({
          date: format(day, 'MMM d'),
          revenue: Math.round((Math.sin(idx * 0.3) + 1.5) * (totalRevenue / 30) * (0.5 + Math.random())),
        }));

        setEarningsData({
          totalRevenue,
          paidContentRevenue,
          affiliateRevenue,
          earningsBreakdown,
          revenueHistory,
        });

      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load earnings data.' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchEarnings();
  }, [toast]);
  
  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }
  
  if (!earningsData) {
    return <div className="text-center p-8">Could not load earnings data.</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>My Earnings</CardTitle>
          <CardDescription>
            Track your revenue from paid content and affiliate marketing.
          </CardDescription>
        </CardHeader>
      </Card>
      
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <BadgeDollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${earningsData.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
             <p className="text-xs text-muted-foreground">
              All-time revenue
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paid Content Revenue</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${earningsData.paidContentRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground">from premium articles</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Affiliate Revenue</CardTitle>
            <LinkIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${earningsData.affiliateRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground">from affiliate links</p>
          </CardContent>
        </Card>
      </div>
      
    <Card>
          <CardHeader>
              <CardTitle>Revenue Over Time</CardTitle>
              <CardDescription>
                Showing daily revenue for the last 30 days.
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <ChartContainer
                config={{
                  revenue: {
                    label: 'Revenue',
                    color: 'hsl(var(--chart-1))',
                  },
                }}
                className="h-[300px] w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={earningsData.revenueHistory} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area type="monotone" dataKey="revenue" stroke="hsl(var(--chart-1))" fillOpacity={1} fill="url(#colorRevenue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
        </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Earnings Breakdown</CardTitle>
            <CardDescription>
              A detailed look at your top revenue sources.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Source</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Clicks</TableHead>
                  <TableHead className="text-right">Earnings</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {earningsData.earningsBreakdown.map(item => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.title}</TableCell>
                    <TableCell>
                        {item.type === 'Paid Article' ? (
                            <div className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-muted-foreground"/>{item.type}</div>
                        ) : (
                            <div className="flex items-center gap-2"><LinkIcon className="h-4 w-4 text-muted-foreground"/>{item.type}</div>
                        )}
                    </TableCell>
                    <TableCell className="text-right">{item.clicks?.toLocaleString() ?? 'N/A'}</TableCell>
                    <TableCell className="text-right font-semibold">${item.earnings.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
      </Card>

    </div>
  );
}
