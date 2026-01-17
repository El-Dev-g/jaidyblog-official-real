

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
import { Badge } from '@/components/ui/badge';
import TrafficChart from '@/components/dashboard/traffic-chart';
import type { Post } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { PieChart, Pie, Cell } from 'recharts';
import { Users, Clock, Zap, BookHeart, Loader2 } from 'lucide-react';

interface AnalyticsStats {
    avgTimeOnPage: string;
    bounceRate: string;
    newVsReturning: string;
    topReferrer: string;
}

export default function AnalyticsPage() {
  const { toast } = useToast();
  const [topPosts, setTopPosts] = useState<(Post)[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [engagementData, setEngagementData] = useState<{type: string; value: number; fill: string}[]>([]);
  const [analyticsStats, setAnalyticsStats] = useState<AnalyticsStats | null>(null);

  useEffect(() => {
    async function fetchAnalyticsData() {
      try {
        const [postsRes, engagementRes, statsRes] = await Promise.all([
            fetch('/api/posts'),
            fetch('/api/analytics/engagement'),
            fetch('/api/analytics/page-stats'),
        ]);

        if (!postsRes.ok || !engagementRes.ok || !statsRes.ok) throw new Error('Failed to fetch analytics data');
        
        const posts: Post[] = await postsRes.json();
        const engagement = await engagementRes.json();
        const stats = await statsRes.json();
        
        setTopPosts(posts);
        setAnalyticsStats(stats);
        
        setEngagementData([
            { type: 'Comments', value: engagement.comments, fill: 'var(--color-comments)' },
            { type: 'Likes', value: engagement.likes, fill: 'var(--color-likes)' },
        ]);

      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load analytics data.' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchAnalyticsData();
  }, [toast]);
  
  const engagementConfig = {
    comments: { label: 'Comments', color: 'hsl(var(--chart-1))' },
    likes: { label: 'Likes', color: 'hsl(var(--chart-3))' },
  } satisfies import('@/components/ui/chart').ChartConfig;


  const sortedTopPosts = [...topPosts].sort((a,b) => (b.likes + b.comments) - (a.likes + a.comments)).slice(0, 5);
  const sortedBookmarkedPosts = [...topPosts].sort((a,b) => b.likes - a.likes).slice(0, 5);
  
  const renderStatCard = (title: string, value: string | undefined, description: string, icon: React.ReactNode) => {
    return (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            {icon}
          </CardHeader>
          <CardContent>
            {isLoading ? <Loader2 className="h-6 w-6 animate-spin"/> : <div className="text-2xl font-bold">{value || '-'}</div> }
            <p className="text-xs text-muted-foreground">
              {description}
            </p>
          </CardContent>
        </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Analytics Dashboard</CardTitle>
          <CardDescription>
            A detailed breakdown of your blog's performance and audience engagement.
          </CardDescription>
        </CardHeader>
      </Card>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {renderStatCard('Avg. Time on Page', analyticsStats?.avgTimeOnPage, 'Calculated from user sessions', <Clock className="h-4 w-4 text-muted-foreground" />)}
        {renderStatCard('Bounce Rate', analyticsStats?.bounceRate, 'From last month', <Zap className="h-4 w-4 text-muted-foreground" />)}
        {renderStatCard('New vs. Returning', analyticsStats?.newVsReturning, 'New / Returning visitors', <Users className="h-4 w-4 text-muted-foreground" />)}
        {renderStatCard('Top Referrer', analyticsStats?.topReferrer, 'Top traffic source', <Users className="h-4 w-4 text-muted-foreground" />)}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
              <CardTitle>Top Performing Posts</CardTitle>
              <CardDescription>
                Your most viewed articles in the last 30 days.
              </CardDescription>
            </CardHeader>
<CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Post</TableHead>
                      <TableHead className="text-right">Views</TableHead>
                      <TableHead className="text-right">Engagement</TableHead>
                    </TableRow>
                  </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={3} className="text-center h-24"><Loader2 className="animate-spin h-8 w-8 text-primary mx-auto" /></TableCell></TableRow>
                  ) : sortedTopPosts.map(post => (
                    <TableRow key={post.id}>
                      <TableCell className="font-medium">{post.title}</TableCell>
                      <TableCell className="text-right">{(post.likes + post.comments).toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="secondary">{post.likes} Likes, {post.comments} Comments</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
        </Card>
        <Card className="lg:col-span-2">
           <CardHeader>
              <CardTitle>Engagement by Type</CardTitle>
              <CardDescription>Breakdown of user interactions.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <ChartContainer config={engagementConfig} className="min-h-[250px] w-full max-w-[300px]">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                  <Pie data={engagementData} dataKey="value" nameKey="type" innerRadius={60} strokeWidth={5}>
                     {engagementData.map((entry) => (
                      <Cell key={`cell-${entry.type}`} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
            </CardContent>
        </Card>
      </div>
      
       <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <BookHeart />
                        <CardTitle>Top Liked Articles</CardTitle>
                    </div>
                    <CardDescription>
                        The articles your readers are liking the most.
                    </CardDescription>
                </CardHeader>
<CardContent className="overflow-x-auto">
                  <Table>
                      <TableHeader>
                      <TableRow>
                          <TableHead>Post</TableHead>
                          <TableHead className="text-right">Likes</TableHead>
                      </TableRow>
                      </TableHeader>
                    <TableBody>
                    {isLoading ? (
                      <TableRow><TableCell colSpan={2} className="text-center h-24"><Loader2 className="animate-spin h-8 w-8 text-primary mx-auto" /></TableCell></TableRow>
                    ) : sortedBookmarkedPosts.map(post => (
                        <TableRow key={post.id}>
                        <TableCell className="font-medium">{post.title}</TableCell>
                        <TableCell className="text-right">{post.likes.toLocaleString()}</TableCell>
                        </TableRow>
                    ))}
                    </TableBody>
                </Table>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Traffic Overview</CardTitle>
                    <CardDescription>
                    Showing traffic sources for the last 30 days.
                    </CardDescription>
                </CardHeader>
                <CardContent className="pl-2">
                    <TrafficChart />
                </CardContent>
            </Card>
       </div>

    </div>
  );
}
