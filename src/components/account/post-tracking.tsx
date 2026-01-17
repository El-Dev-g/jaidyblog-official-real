
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import type { Post } from '@/lib/types';

interface TrackingItem {
    id: string;
    postTitle: string;
    status: 'Opened' | 'Delivered' | 'Sent' | 'Bounced';
    date: Date;
}

export function PostTracking() {
    const [trackingData, setTrackingData] = useState<TrackingItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
      async function fetchTrackingData() {
        try {
          const res = await fetch('/api/posts');
          if (!res.ok) throw new Error('Failed to fetch posts for tracking');
          const posts: Post[] = await res.json();
          const statuses: TrackingItem['status'][] = ['Opened', 'Delivered', 'Sent', 'Bounced'];
const simulatedData = posts.slice(0, 4)
            .filter(post => post.publishedAt)
            .map((post, index) => ({
              id: post.id,
              postTitle: post.title,
              status: statuses[index % statuses.length],
              date: new Date(post.publishedAt!),
            }));
          setTrackingData(simulatedData);
        } catch (error) {
          console.error("Failed to load tracking data", error);
        } finally {
          setIsLoading(false);
        }
      }
      fetchTrackingData();
    }, []);
    
    const getStatusBadge = (status: 'Opened' | 'Delivered' | 'Sent' | 'Bounced') => {
        switch(status) {
            case 'Opened': return <Badge variant="secondary">Opened</Badge>;
            case 'Delivered': return <Badge>Delivered</Badge>;
            case 'Sent': return <Badge variant="outline">Sent</Badge>;
            case 'Bounced': return <Badge variant="destructive">Bounced</Badge>;
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Post Tracking</CardTitle>
                <CardDescription>Track the delivery status of recent posts sent to you.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Post Title</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Date</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow><TableCell colSpan={3} className="h-24 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                        ) : trackingData.length > 0 ? (
                           trackingData.map(item => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium">{item.postTitle}</TableCell>
                                <TableCell>{getStatusBadge(item.status)}</TableCell>
                                <TableCell className="text-right">{format(item.date, 'MMM d, yyyy')}</TableCell>
                            </TableRow>
                        ))
                        ) : (
                             <TableRow><TableCell colSpan={3} className="h-24 text-center">No tracking data available.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
