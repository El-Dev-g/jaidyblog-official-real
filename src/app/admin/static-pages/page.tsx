

'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { FileText, Link as LinkIcon, Trash2, PlusCircle, Eye, Loader2, Mail, Phone, MapPin, Clock } from 'lucide-react';

const socialLinkSchema = z.object({
  platform: z.string().min(1, 'Platform is required.'),
  url: z.string().url('Must be a valid URL.'),
});

const contactInfoSchema = z.object({
  email: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  hours: z.string().optional(),
});

const staticPagesSchema = z.object({
  about: z.string().optional(),
  contact: z.string().optional(),
  terms: z.string().optional(),
  privacy: z.string().optional(),
  socialLinks: z.array(socialLinkSchema).optional(),
  contactInfo: contactInfoSchema.optional(),
});

type StaticPagesFormValues = z.infer<typeof staticPagesSchema>;

const pageSections = [
    { name: 'about', title: 'About Page', description: 'Content for your "About Us" page.', href: '/about' },
    { name: 'contact', title: 'Contact Page', description: 'Information for your "Contact Us" page.', href: '/contact' },
    { name: 'terms', title: 'Terms of Service', description: 'Your website\'s terms and conditions.', href: '/terms' },
    { name: 'privacy', title: 'Privacy Policy', description: 'Your website\'s privacy policy.', href: '/privacy' },
] as const;

export default function StaticPages() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  
const form = useForm<StaticPagesFormValues>({
      resolver: zodResolver(staticPagesSchema),
      defaultValues: { socialLinks: [], contactInfo: { email: '', phone: '', address: '', hours: '' } },
    });
  
  useEffect(() => {
    async function fetchSettings() {
      try {
        const response = await fetch('/api/settings');
        if (!response.ok) throw new Error('Failed to fetch settings');
        const settings = await response.json();
        form.reset(settings.staticPages);
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load page content.' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchSettings();
  }, [form, toast]);
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'socialLinks',
  });

  const onSubmit = async (data: StaticPagesFormValues) => {
    try {
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staticPages: data }),
      });
      if (!response.ok) throw new Error('Failed to save content');
      toast({
        title: 'Static Pages Updated',
        description: 'Your changes have been saved successfully.',
      });
    } catch (error) {
       toast({ variant: 'destructive', title: 'Error', description: 'Could not save page content.' });
    }
  };
  
  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pageSections.map(section => (
                <Card key={section.name}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <FileText />
                            <CardTitle>{section.title}</CardTitle>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={section.href} target="_blank">
                                <Eye className="mr-2 h-4 w-4" /> View Page
                            </Link>
                        </Button>
                    </div>
                    <CardDescription>{section.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name={section.name}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Textarea {...field} className="min-h-[150px]" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
            ))}
        </div>
        
<Card>
              <CardHeader>
                  <div className="flex items-center gap-2">
                      <LinkIcon />
                      <CardTitle>Social Media Links</CardTitle>
                  </div>
                  <CardDescription>Manage links to your social media profiles.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                  {fields.map((field, index) => (
                      <div key={field.id} className="flex gap-4 items-end">
                          <FormField
                              control={form.control}
                              name={`socialLinks.${index}.platform`}
                              render={({ field }) => (
                                  <FormItem className="flex-1">
                                      <FormLabel>Platform</FormLabel>
                                      <FormControl>
                                          <Input placeholder="e.g., Twitter" {...field} />
                                      </FormControl>
                                      <FormMessage />
                                  </FormItem>
                              )}
                          />
                           <FormField
                              control={form.control}
                              name={`socialLinks.${index}.url`}
                              render={({ field }) => (
                                  <FormItem className="flex-1">
                                      <FormLabel>URL</FormLabel>
                                      <FormControl>
                                          <Input placeholder="https://..." {...field} />
                                      </FormControl>
                                      <FormMessage />
                                  </FormItem>
                              )}
                          />
                          <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                              <Trash2 className="h-4 w-4" />
                          </Button>
                      </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => append({ platform: '', url: '' })}
                  >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Social Link
                  </Button>
              </CardContent>
          </Card>

          <Card>
              <CardHeader>
                  <div className="flex items-center gap-2">
                      <Mail />
                      <CardTitle>Contact Information</CardTitle>
                  </div>
                  <CardDescription>Contact details displayed on the Contact Us page.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                          control={form.control}
                          name="contactInfo.email"
                          render={({ field }) => (
                              <FormItem>
                                  <FormLabel className="flex items-center gap-2">
                                      <Mail className="h-4 w-4" /> Email Address
                                  </FormLabel>
                                  <FormControl>
                                      <Input placeholder="contact@example.com" {...field} />
                                  </FormControl>
                                  <FormMessage />
                              </FormItem>
                          )}
                      />
                      <FormField
                          control={form.control}
                          name="contactInfo.phone"
                          render={({ field }) => (
                              <FormItem>
                                  <FormLabel className="flex items-center gap-2">
                                      <Phone className="h-4 w-4" /> Phone Number
                                  </FormLabel>
                                  <FormControl>
                                      <Input placeholder="+1 (555) 123-4567" {...field} />
                                  </FormControl>
                                  <FormMessage />
                              </FormItem>
                          )}
                      />
                      <FormField
                          control={form.control}
                          name="contactInfo.address"
                          render={({ field }) => (
                              <FormItem>
                                  <FormLabel className="flex items-center gap-2">
                                      <MapPin className="h-4 w-4" /> Address
                                  </FormLabel>
                                  <FormControl>
                                      <Input placeholder="123 Main St, City, State 12345" {...field} />
                                  </FormControl>
                                  <FormMessage />
                              </FormItem>
                          )}
                      />
                      <FormField
                          control={form.control}
                          name="contactInfo.hours"
                          render={({ field }) => (
                              <FormItem>
                                  <FormLabel className="flex items-center gap-2">
                                      <Clock className="h-4 w-4" /> Business Hours
                                  </FormLabel>
                                  <FormControl>
                                      <Input placeholder="Mon-Fri: 9AM - 5PM EST" {...field} />
                                  </FormControl>
                                  <FormMessage />
                              </FormItem>
                          )}
                      />
                  </div>
              </CardContent>
          </Card>
        
        <div className="sticky bottom-0 bg-background py-4">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
              Save All Changes
            </Button>
        </div>
      </form>
    </Form>
  );
}
