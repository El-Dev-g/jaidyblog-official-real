

'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Globe, FileText, Share2, Loader2 } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const seoSchema = z.object({
  titleTemplate: z.string().min(1, 'Title template is required.'),
  metaDescription: z.string().optional(),
  ogImageUrl: z.string().optional(),
  autoSitemap: z.boolean().default(true),
  noIndex: z.boolean().default(false),
});

type SeoFormValues = z.infer<typeof seoSchema>;

export default function SeoPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  const form = useForm<SeoFormValues>({
    resolver: zodResolver(seoSchema),
    defaultValues: {
      titleTemplate: '%post_title% | Jaidyblog',
      metaDescription: '',
      ogImageUrl: '',
      autoSitemap: true,
      noIndex: false,
    },
  });

  useEffect(() => {
    async function fetchSettings() {
      try {
        const response = await fetch('/api/settings');
        if (!response.ok) throw new Error('Failed to fetch settings');
        const settings = await response.json();
        if (settings.seo) {
          form.reset(settings.seo);
        }
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load SEO settings.' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchSettings();
  }, [form, toast]);

  const onSubmit = async (data: SeoFormValues) => {
    try {
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seo: data }),
      });
      if (!response.ok) throw new Error('Failed to save settings');
      toast({
        title: 'Settings Saved',
        description: 'Your SEO settings have been updated.',
      });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not save SEO settings.' });
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Global SEO Settings</CardTitle>
          <CardDescription>
            Manage default SEO settings for your entire blog. These can be overridden on a per-post basis.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <FormField
            control={form.control}
            name="titleTemplate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Site Title Template</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <p className="text-sm text-muted-foreground">
                  Use %post_title% as a placeholder for the individual post's title.
                </p>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="metaDescription"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Default Meta Description</FormLabel>
                <FormControl>
                  <Textarea placeholder="A short, compelling description of your blog." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Share2 />
            <CardTitle>OpenGraph & Social Sharing</CardTitle>
          </div>
          <CardDescription>
            Customize how your content appears when shared on social media platforms like Facebook, Twitter, and LinkedIn.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <FormField
            control={form.control}
            name="ogImageUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Default Social Share Image URL</FormLabel>
                <FormControl>
                  <Input placeholder="https://your-domain.com/default-social-image.png" {...field} />
                </FormControl>
                <p className="text-sm text-muted-foreground">
                  This image will be used if a post doesn't have its own featured image. Recommended size: 1200x630px.
                </p>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
           <div className="flex items-center gap-2">
            <FileText />
            <CardTitle>Sitemap & Robots.txt</CardTitle>
          </div>
          <CardDescription>
            Manage how search engines crawl and index your site.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <FormField
            control={form.control}
            name="autoSitemap"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <FormLabel className="font-medium">
                    Auto-generate sitemap.xml
                  </FormLabel>
                  <p className="text-sm text-muted-foreground">Keep your sitemap updated automatically.</p>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="noIndex"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <FormLabel className="font-medium">
                    Discourage search engines from indexing this site
                  </FormLabel>
                  <p className="text-sm text-muted-foreground">This will update your `robots.txt` file.</p>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
        </CardContent>
         <CardFooter>
           <Button type="submit" disabled={form.formState.isSubmitting}>
             {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
             Save All Settings
           </Button>
        </CardFooter>
      </Card>

      </form>
    </Form>
  );
}
