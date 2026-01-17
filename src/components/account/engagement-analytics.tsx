'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { BarChart, MailOpen, MousePointerClick, Loader2 } from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { useSubscription } from '@/hooks/use-subscription';

interface EngagementStats {
  openRate: number;
  clickRate: number;
  totalOpens: number;
}

export function EngagementAnalytics() {
  const { user, isLoading: isUserLoading } = useSubscription();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<EngagementStats>({ openRate: 0, clickRate: 0, totalOpens: 0 });
  const [chartData, setChartData] = useState<{ month: string; opens: number }[]>([]);

  useEffect(() => {
    async function fetchEngagementData() {
      if (!isUserLoading && user) {
        try {
          const res = await fetch('/api/analytics/engagement');
          if (res.ok) {
            const data = await res.json();
            const totalEngagement = (data.comments || 0) + (data.likes || 0);
            const openRate = totalEngagement > 0 ? Math.min(Math.round((data.comments / totalEngagement) * 100), 100) : 0;
            const clickRate = totalEngagement > 0 ? Math.min(Math.round((data.likes / totalEngagement) * 30), 100) : 0;
            
            setStats({
              openRate: openRate || 0,
              clickRate: clickRate || 0,
              totalOpens: data.comments || 0,
            });
          }
        } catch (error) {
          console.error('Failed to fetch engagement data', error);
        } finally {
          setIsLoading(false);
        }
      } else if (!isUserLoading && !user) {
        setIsLoading(false);
      }
    }
    fetchEngagementData();
  }, [user, isUserLoading]);

  if (isLoading || isUserLoading) {
    return (
      <Card>
        <CardContent className="p-6 flex items-center justify-center min-h-[200px]">
          <Loader2 className="animate-spin h-8 w-8 text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>My Engagement</CardTitle>
        <CardDescription>Here's how you've been interacting with our content.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-2"><MailOpen /><span>Open Rate</span></div>
                <p className="text-3xl font-bold">{stats.openRate}%</p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-2"><MousePointerClick /><span>Click Rate</span></div>
                <p className="text-3xl font-bold">{stats.clickRate}%</p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-2"><BarChart /><span>Total Opens</span></div>
                <p className="text-3xl font-bold">{stats.totalOpens}</p>
            </div>
        </div>

        <div>
            <h4 className="text-md font-semibold mb-2 text-center">Your Opens Over Time</h4>
            {chartData.length > 0 ? (
             <ChartContainer config={{}} className="h-[250px] w-full">
              <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
                  <YAxis tickLine={false} axisLine={false} tickMargin={8} fontSize={12} tickFormatter={(value) => `${value}%`} />
                  <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
                  <Line
                    dataKey="opens"
                    name="Open Rate"
                    type="monotone"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{ r: 4, fill: "hsl(var(--primary))", stroke: "hsl(var(--background))" }}
                  />
              </LineChart>
            </ChartContainer>
            ) : (
                <div className="h-[250px] w-full flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                    Historical engagement data is not yet available.
                </div>
            )}
        </div>
      </CardContent>
    </Card>
  );
}
