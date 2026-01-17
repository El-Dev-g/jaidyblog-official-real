
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

import { PublicPage } from '@/components/blog/public-page';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

const affiliateSchema = z.object({
  name: z.string().min(2, 'Your name is required.'),
  email: z.string().email('Please enter a valid email.'),
  website: z.preprocess(
    (arg) => {
      if (typeof arg === 'string' && arg.length > 0 && !arg.startsWith('http')) {
        return `https://${arg}`;
      }
      return arg;
    },
    z.string().url('Please enter a valid website, blog, or social media URL.')
  ),
});

type AffiliateFormValues = z.infer<typeof affiliateSchema>;

export default function AffiliateProgramPage() {
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<AffiliateFormValues>({
    resolver: zodResolver(affiliateSchema),
    defaultValues: {
      name: '',
      email: '',
      website: '',
    },
  });

  const { isSubmitting } = form.formState;

  const onSubmit = async (data: AffiliateFormValues) => {
    try {
      const response = await fetch('/api/affiliates/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit application.');
      }

      toast({
        title: 'Application Submitted!',
        description: 'Thank you for your interest. We will review your application and get back to you soon.',
      });
      form.reset();
      router.push('/');
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Submission Failed',
        description: (error as Error).message,
      });
    }
  };

  return (
    <PublicPage title="Become an Affiliate">
        <p className="text-center">
            Join our affiliate program and earn by promoting our content. We offer competitive commissions and a dedicated support team to help you succeed.
        </p>
        <Card className="mt-12">
            <CardHeader>
                <CardTitle>Affiliate Program Application</CardTitle>
                <CardDescription>Fill out the form below to apply.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Full Name</FormLabel>
                                    <FormControl><Input placeholder="e.g., Alex Doe" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email Address</FormLabel>
                                    <FormControl><Input type="email" placeholder="alex.doe@example.com" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="website"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Your Website, Blog, or Social Profile</FormLabel>
                                    <FormControl><Input type="text" placeholder="yourblog.com" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="flex justify-end">
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Submit Application
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    </PublicPage>
  );
}
