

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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UploadCloud } from 'lucide-react';

const advertiseSchema = z.object({
  companyName: z.string().min(2, 'Company name is required.'),
  contactPerson: z.string().min(2, 'Contact person is required.'),
  email: z.string().email('Please enter a valid email.'),
  website: z.string().url('Please enter a valid website URL.'),
  message: z.string().min(20, 'Please provide a brief message about your campaign.'),
  logo: z.any().optional(),
});

type AdvertiseFormValues = z.infer<typeof advertiseSchema>;

export default function AdvertisePage() {
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<AdvertiseFormValues>({
    resolver: zodResolver(advertiseSchema),
    defaultValues: {
      companyName: '',
      contactPerson: '',
      email: '',
      website: '',
      message: '',
    },
  });

  const logoFile = form.watch('logo');

  const onSubmit = (data: AdvertiseFormValues) => {
    console.log(data);
    toast({
      title: 'Partnership Request Sent!',
      description: 'Thank you for your interest. We will review your request and get back to you soon.',
    });
    form.reset();
    router.push('/');
  };

  return (
    <PublicPage title="Advertise With Us">
        <p className="text-center">
            Interested in promoting your brand, product, or service to our engaged audience? Fill out the form below to get in touch with our partnerships team.
        </p>
        <Card className="mt-12">
            <CardHeader>
                <CardTitle>Partnership Inquiry</CardTitle>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="companyName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Company Name</FormLabel>
                                        <FormControl><Input placeholder="e.g., Creative Inc." {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="contactPerson"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Contact Person</FormLabel>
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
                                        <FormControl><Input type="email" placeholder="alex.doe@creative.com" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="website"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Company Website</FormLabel>
                                        <FormControl><Input type="url" placeholder="https://creative.com" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <FormField
                            control={form.control}
                            name="message"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Message</FormLabel>
                                    <FormControl>
                                        <Textarea className="min-h-[120px]" placeholder="Tell us about your product and what you'd like to promote..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="logo"
                            render={({ field: { onChange, value, ...rest } }) => (
                                <FormItem>
                                    <FormLabel>Brand Logo</FormLabel>
                                    <FormControl>
                                       <div className="flex justify-center rounded-lg border-2 border-dashed border-muted-foreground/50 px-6 py-10">
                                            <div className="text-center">
                                                <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground"/>
                                                <div className="mt-4 flex text-sm leading-6 text-muted-foreground">
                                                    <label htmlFor="file-upload" className="relative cursor-pointer rounded-md font-semibold text-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 hover:text-primary/80">
                                                        <span>Upload a file</span>
                                                        <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={e => onChange(e.target.files ? e.target.files[0] : null)} {...rest} />
                                                    </label>
                                                    <p className="pl-1">or drag and drop</p>
                                                </div>
                                                 <p className="text-xs leading-5 text-muted-foreground/80">PNG, JPG, SVG up to 2MB</p>
                                            </div>
                                        </div>
                                    </FormControl>
                                    {logoFile && <p className="text-sm text-muted-foreground mt-2">Selected file: {logoFile.name}</p>}
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="flex justify-end">
                            <Button type="submit">Submit Request</Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    </PublicPage>
  );
}
