
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

import { PublicPage } from '@/components/blog/public-page';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import slugify from 'slugify';

const contributionSchema = z.object({
  authorName: z.string().min(2, 'Your name is required.'),
  email: z.string().email('Please enter a valid email.'),
  title: z.string().min(10, 'Your article title must be at least 10 characters.'),
  content: z.string().min(100, 'Your article must be at least 100 characters long.'),
});

type ContributionFormValues = z.infer<typeof contributionSchema>;

export default function ContributePage() {
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<ContributionFormValues>({
    resolver: zodResolver(contributionSchema),
    defaultValues: {
      authorName: '',
      email: '',
      title: '',
      content: '',
    },
  });
  
  const { isSubmitting } = form.formState;

  const onSubmit = async (data: ContributionFormValues) => {
    try {
      // In a real app, we might create a guest author or link to an existing user
      // For now, we'll hardcode the guest author ID
      const guestAuthorId = 'a1b2c3d4-e5f6-7890-1234-567890abcdef';
      
      const postData = {
        title: data.title,
        content: data.content,
        slug: slugify(data.title, { lower: true, strict: true }),
        author_id: guestAuthorId,
        status: 'Draft',
        category: 'Community', // Assign a default category for submissions
        tags: `guest post, ${data.authorName}`,
        publishedAt: new Date().toISOString(),
        imageUrl: 'post5', // Default placeholder image
        imageHint: 'community submission',
        seo: {
          title: data.title,
          metaDescription: data.content.substring(0, 155),
        },
        premium: false,
        featured: false,
        likes: 0,
        comments: 0
      };

      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postData),
      });

      if (!response.ok) {
        throw new Error('Failed to submit your article. Please try again.');
      }

      toast({
        title: 'Submission Successful!',
        description: 'Thank you for your contribution. Our editors will review it shortly.',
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
    <PublicPage title="Write for Us">
        <p className="text-center">
            Have a story to tell or an expertise to share? We welcome contributions from our community. Fill out the form below to submit your article for review.
        </p>
        <Card className="mt-12">
            <CardHeader>
                <CardTitle>Submit Your Article</CardTitle>
                <CardDescription>Our editorial team will review your submission and contact you if it's a good fit for our blog.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                         <div className="grid md:grid-cols-2 gap-6">
                             <FormField
                                control={form.control}
                                name="authorName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Your Name</FormLabel>
                                        <FormControl><Input placeholder="e.g., Jane Doe" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Your Email Address</FormLabel>
                                        <FormControl><Input type="email" placeholder="jane.doe@example.com" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Article Title</FormLabel>
                                    <FormControl><Input placeholder="A Catchy and Descriptive Title" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="content"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Article Content</FormLabel>
                                    <FormControl>
                                        <Textarea className="min-h-[300px]" placeholder="Write your masterpiece here. Markdown is supported." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="flex justify-end">
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Submit for Review
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    </PublicPage>
  );
}
