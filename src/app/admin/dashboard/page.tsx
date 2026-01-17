

'use client';

import { useState, useEffect } from 'react';
import {
  Activity,
  ArrowUpRight,
  Eye,
  Users,
  Loader2,
  FileText,
} from 'lucide-react';
import type { Post, User as UserType } from '@/lib/types';
import StatCard from '@/components/dashboard/stat-card';
import TrafficChart from '@/components/dashboard/traffic-chart';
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
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

interface DashboardData {
    recentPosts: Post[];
    stats: {
        totalViews: number;
        totalReaders: number;
        engagement: number;
        totalPosts: number;
    };
    adminName?: string;
}

export default function DashboardPage() {
  const { toast } = useToast();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const response = await fetch('/api/dashboard');
        if (!response.ok) throw new Error('Failed to fetch dashboard data');
        const data: DashboardData = await response.json();
        setDashboardData(data);
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not load dashboard data.',
        });
      } finally {
        setIsLoading(false);
      }
    }
    fetchDashboardData();
  }, [toast]);

  if (isLoading) {
    return (
        <div className="flex flex-col gap-6">
            <Card><CardHeader><CardTitle>Welcome back!</CardTitle><CardDescription>Here's a quick overview of your blog's performance. Ready to create some magic?</CardDescription></CardHeader></Card>
            <div className="flex items-center justify-center p-8 min-h-[50vh]">
                <Loader2 className="animate-spin h-12 w-12 text-primary" />
            </div>
        </div>
    );
  }

  if (!dashboardData) {
      return <div>Error loading data.</div>
  }

  const { recentPosts, stats, adminName } = dashboardData;
  const displayName = adminName ? adminName.split(' ')[0] : 'Admin';

  return (
    <div className="flex flex-col gap-6">
       <Card>
        <CardHeader>
          <CardTitle>Welcome back, {displayName}!</CardTitle>
          <CardDescription>
            Here's a quick overview of your blog's performance. Ready to create some magic?
          </CardDescription>
        </CardHeader>
      </Card>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Views" value={stats.totalViews.toLocaleString()} change="from last month" changeType="increase" icon={<Eye className="h-4 w-4 text-muted-foreground" />} />
        <StatCard title="Readers" value={stats.totalReaders.toLocaleString()} change="from last month" changeType="increase" icon={<Users className="h-4 w-4 text-muted-foreground" />} />
        <StatCard title="Total Posts" value={stats.totalPosts.toLocaleString()} change="All-time" changeType="neutral" icon={<FileText className="h-4 w-4 text-muted-foreground" />} />
        <StatCard title="Engagement" value={stats.engagement.toLocaleString()} change="from last month" changeType="increase" icon={<Activity className="h-4 w-4 text-muted-foreground" />} />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
        <Card className="col-span-1 lg:col-span-4">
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
        <Card className="col-span-1 lg:col-span-3">
<CardHeader className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="grid gap-2">
                <CardTitle>Recent Posts</CardTitle>
                <CardDescription>
                  Your most recently published and drafted articles.
                </CardDescription>
              </div>
              <Button asChild size="sm" className="sm:ml-auto gap-1">
                <Link href="/admin/posts">
                  View All
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead className="hidden sm:table-cell">Status</TableHead>
                  <TableHead className="text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentPosts.map((post) => (
                  <TableRow key={post.id}>
                    <TableCell>
                      <div className="font-medium">{post.title}</div>
<div className="hidden text-sm text-muted-foreground md:inline">
                          by {post.author?.name || 'Unknown'}
                        </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge
                        className="text-xs"
                        variant={
                          post.status === 'Published'
                            ? 'secondary'
                            : post.status === 'Draft'
                            ? 'outline'
                            : 'default'
                        }
                      >
                        {post.status}
                      </Badge>
                    </TableCell>
<TableCell className="text-right">
                        {post.publishedAt ? format(new Date(post.publishedAt), 'MMM d, yyyy') : '-'}
                      </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
