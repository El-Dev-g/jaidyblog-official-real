

'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Lock, Shield, Newspaper, DollarSign, BookLock, Loader2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import Link from 'next/link';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import type { Post } from '@/lib/types';

const paywallSchema = z.object({
  enabled: z.boolean().default(false),
  freeArticlesCount: z.coerce.number().min(0, 'Must be a non-negative number.').default(3),
  paywallMessageTitle: z.string().min(5, 'Title must be at least 5 characters.').default('Unlock Premium Content'),
  paywallMessageBody: z.string().min(10, 'Body must be at least 10 characters.').default('You have reached your limit of free articles. Subscribe for unlimited access.'),
  paymentProvider: z.string().min(1, 'Please select a payment provider.').default('stripe'),
  premiumArticles: z.array(z.string()).default([]),
});

type PaywallFormValues = z.infer<typeof paywallSchema>;

export default function PaywallPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  
  const form = useForm<PaywallFormValues>({
    resolver: zodResolver(paywallSchema),
    defaultValues: {
      enabled: false,
      freeArticlesCount: 3,
      paywallMessageTitle: 'Unlock Premium Content',
      paywallMessageBody: 'You have reached your limit of free articles. Subscribe for unlimited access.',
      paymentProvider: 'stripe',
      premiumArticles: [],
    },
  });
  
  useEffect(() => {
    async function fetchInitialData() {
      try {
        const [settingsRes, postsRes] = await Promise.all([
          fetch('/api/settings'),
          fetch('/api/posts'),
        ]);
        if (!settingsRes.ok || !postsRes.ok) {
          throw new Error('Failed to fetch initial data');
        }
        const settings = await settingsRes.json();
        const posts = await postsRes.json();
        
        form.reset(settings.paywall);
        setAllPosts(posts);

      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load paywall settings or posts.' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchInitialData();
  }, [form, toast]);


  const onSubmit = async (data: PaywallFormValues) => {
    try {
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paywall: data }),
      });
      if (!response.ok) throw new Error('Failed to save settings');
      toast({
        title: 'Paywall Settings Saved',
        description: 'Your content paywall settings have been successfully updated.',
      });
    } catch (error) {
       toast({ variant: 'destructive', title: 'Error', description: 'Could not save paywall settings.' });
    }
  };

  const isEnabled = form.watch('enabled');
  const premiumArticles = form.watch('premiumArticles');
  
  const toggleArticle = (postId: string) => {
    const currentSelection = form.getValues('premiumArticles');
    const newSelection = currentSelection.includes(postId)
      ? currentSelection.filter((id) => id !== postId)
      : [...currentSelection, postId];
    form.setValue('premiumArticles', newSelection, { shouldDirty: true });
  };
  
  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit, (errors) => {
          console.error('Form validation errors:', errors);
          toast({
            variant: 'destructive',
            title: 'Form Error',
            description: 'Please check the form for errors. Some required fields may be missing.',
          });
        })}
        className="space-y-6"
      >
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock />
              <CardTitle>Content Paywall Settings</CardTitle>
            </div>
            <CardDescription>
              Configure the settings for your content paywall to monetize your articles.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="enabled"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="paywall-enabled" className="text-base font-semibold">
                      Enable Paywall
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Turn the content paywall on or off for your entire blog.
                    </p>
                  </div>
                  <FormControl>
                    <Switch
                      id="paywall-enabled"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {isEnabled && (
          <>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Newspaper />
                  <CardTitle>Paywall Rules</CardTitle>
                </div>
                <CardDescription>
                  Set the rules for when the paywall will be displayed to readers.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="freeArticlesCount"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="free-articles-count">Free Articles Per Month</Label>
                      <FormControl>
                        <Input id="free-articles-count" type="number" {...field} />
                      </FormControl>
                      <p className="text-sm text-muted-foreground">
                        Number of articles a visitor can read for free before seeing the paywall.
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
                  <BookLock />
                  <CardTitle>Premium Content Selection</CardTitle>
                </div>
                <CardDescription>
                  Choose specific articles to place behind the paywall.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                 <FormField
                    control={form.control}
                    name="premiumArticles"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select Articles</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                className="w-full justify-between"
                              >
                                Select articles...
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                               <Command>
                                <CommandInput placeholder="Search articles..." />
                                <CommandList>
                                  <CommandEmpty>No articles found.</CommandEmpty>
                                  <CommandGroup>
                                    {allPosts.map((post) => (
                                      <CommandItem
                                        key={post.id}
                                        value={post.title}
                                        onSelect={() => toggleArticle(post.id)}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            premiumArticles.includes(post.id)
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                        {post.title}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                          <FormDescription>
                            These articles will be protected by the paywall.
                          </FormDescription>
                          <FormMessage />
                      </FormItem>
                    )}
                  />
                  {premiumArticles.length > 0 && (
                    <div className="space-y-2 pt-4">
                        <Label>Selected Premium Articles:</Label>
                        <div className="flex flex-wrap gap-2">
                            {premiumArticles.map(postId => {
                                const post = allPosts.find(p => p.id === postId);
                                if (!post) return null;
                                return (
                                    <Badge key={postId} variant="secondary" className="flex items-center gap-2">
                                        {post.title}
                                        <button onClick={() => toggleArticle(postId)} className="rounded-full hover:bg-muted-foreground/20 p-0.5">
                                            <X className="h-3 w-3"/>
                                        </button>
                                    </Badge>
                                )
                            })}
                        </div>
                    </div>
                  )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Shield />
                  <CardTitle>Paywall Message</CardTitle>
                </div>
                <CardDescription>
                  Customize the message that appears when a reader hits the paywall.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="paywallMessageTitle"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="paywall-title">Message Title</Label>
                      <FormControl>
                        <Input id="paywall-title" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="paywallMessageBody"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="paywall-body">Message Body</Label>
                      <FormControl>
                        <Textarea id="paywall-body" {...field} />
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
                  <DollarSign />
                  <CardTitle>Payment Provider</CardTitle>
                </div>
                <CardDescription>
                  Connect a payment provider to process subscriptions.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="paymentProvider"
                  render={({ field }) => (
                    <FormItem>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a payment provider" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="stripe">Stripe</SelectItem>
                          <SelectItem value="paypal" disabled>PayPal (coming soon)</SelectItem>
                          <SelectItem value="paystack" disabled>Paystack (coming soon)</SelectItem>
                        </SelectContent>
                      </Select>
                      <div className="text-sm text-muted-foreground mt-2 flex items-center justify-between">
                        <p>You can manage your payment provider integrations here.</p>
                        <Button asChild variant="link" size="sm">
                            <Link href="/admin/integrations">Go to Integrations</Link>
                        </Button>
                      </div>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </>
        )}

        <div className="sticky bottom-0 bg-background py-4">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
              Save Settings
            </Button>
        </div>
      </form>
    </Form>
  );
}
