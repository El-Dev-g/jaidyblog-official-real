

'use client';

import { useEffect, useState, useRef } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import { ThemeToggle } from '@/components/theme-toggle';
import { useToast } from '@/hooks/use-toast';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Palette, Type, Megaphone, Settings as SettingsIcon, Loader2, User, Upload, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const appearanceSchema = z.object({
  primaryColor: z.string().regex(/^(\d{1,3})\s(\d{1,3})%\s(\d{1,3})%$/, "Must be HSL values like '240 40% 50%'"),
  backgroundColor: z.string().regex(/^(\d{1,3})\s(\d{1,3})%\s(\d{1,3})%$/, "Must be HSL values like '240 100% 98%'"),
  accentColor: z.string().regex(/^(\d{1,3})\s(\d{1,3})%\s(\d{1,3})%$/, "Must be HSL values like '240 60% 94%'"),
  headlineFont: z.string(),
  bodyFont: z.string(),
});
type AppearanceFormValues = z.infer<typeof appearanceSchema>;

const bannerSchema = z.object({
    headline: z.string().min(1, "Headline is required."),
    collapsedText: z.string().min(1, "Collapsed text is required."),
    expandedText: z.string().min(1, "Expanded text is required."),
});
type BannerFormValues = z.infer<typeof bannerSchema>;

const siteSettingsSchema = z.object({
    blogName: z.string().min(1, "Blog name is required."),
    blogDescription: z.string().optional(),
    blogUrl: z.string().url("Please enter a valid URL.").optional(),
});
type SiteSettingsFormValues = z.infer<typeof siteSettingsSchema>;


export default function SettingsPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<{ name?: string; avatar_url?: string } | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isDeletingAvatar, setIsDeletingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const siteSettingsForm = useForm<SiteSettingsFormValues>({
    resolver: zodResolver(siteSettingsSchema),
    defaultValues: {
        blogName: '',
        blogDescription: '',
        blogUrl: '',
    },
  });
  
  const bannerForm = useForm<BannerFormValues>({
    resolver: zodResolver(bannerSchema),
    defaultValues: {
        headline: '',
        collapsedText: '',
        expandedText: '',
    },
  });

  const appearanceForm = useForm<AppearanceFormValues>({
    resolver: zodResolver(appearanceSchema),
    defaultValues: {
        primaryColor: '',
        backgroundColor: '',
        accentColor: '',
        headlineFont: '',
        bodyFont: '',
    },
  });

  useEffect(() => {
    async function fetchSettings() {
      try {
        const [settingsRes, userRes] = await Promise.all([
          fetch('/api/settings'),
          fetch('/api/users/me')
        ]);
        
        if (!settingsRes.ok) {
          throw new Error('Failed to fetch settings');
        }
        const settings = await settingsRes.json();
        siteSettingsForm.reset(settings.site);
        bannerForm.reset(settings.banner);
        appearanceForm.reset(settings.appearance);

        if (userRes.ok) {
          const userData = await userRes.json();
          setCurrentUser(userData);
        }
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not load settings.',
        });
      } finally {
        setIsLoading(false);
      }
    }
    fetchSettings();
  }, [siteSettingsForm, bannerForm, appearanceForm, toast]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/users/me/avatar', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to upload avatar');
      }

      const data = await response.json();
      setCurrentUser(prev => prev ? { ...prev, avatar_url: data.avatar_url } : null);
      toast({
        title: 'Avatar Updated',
        description: 'Your profile picture has been updated successfully.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Could not upload avatar.',
      });
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAvatarDelete = async () => {
    setIsDeletingAvatar(true);
    try {
      const response = await fetch('/api/users/me/avatar', {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to remove avatar');
      }

      setCurrentUser(prev => prev ? { ...prev, avatar_url: undefined } : null);
      toast({
        title: 'Avatar Removed',
        description: 'Your profile picture has been removed.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Could not remove avatar.',
      });
    } finally {
      setIsDeletingAvatar(false);
    }
  };


  const onSiteSettingsSubmit = async (data: SiteSettingsFormValues) => {
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ site: data }),
      });
      toast({
        title: 'Settings Saved',
        description: 'Your blog settings have been updated.',
      });
    } catch (error) {
       toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not save site settings.',
      });
    }
  };

  const onAppearanceSubmit = async (data: AppearanceFormValues) => {
    // In a real app, you would send this to a backend to save and maybe regenerate CSS
    const root = document.documentElement;
    root.style.setProperty('--primary', data.primaryColor);
    root.style.setProperty('--background', data.backgroundColor);
    root.style.setProperty('--accent', data.accentColor);
    
    document.body.style.fontFamily = data.bodyFont;
    document.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach(el => {
        (el as HTMLElement).style.fontFamily = data.headlineFont;
    });

    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appearance: data }),
      });
      toast({
        title: 'Appearance Settings Saved',
        description: 'Your new colors and fonts have been applied.',
      });
    } catch (error) {
       toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not save appearance settings.',
      });
    }
  };

  const onBannerSubmit = async (data: BannerFormValues) => {
     try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ banner: data }),
      });
      toast({
        title: 'Banner Updated',
        description: 'The site-wide banner has been updated successfully.',
      });
    } catch (error) {
       toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not save banner settings.',
      });
    }
  };
  
  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }


  return (
    <div className="grid gap-6">
        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <User />
                    <CardTitle>Profile Picture</CardTitle>
                </div>
                <CardDescription>Upload or update your profile picture.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center gap-6">
                    <Avatar className="h-24 w-24">
                        <AvatarImage src={currentUser?.avatar_url} alt={currentUser?.name || 'User'} />
                        <AvatarFallback className="text-2xl">
                            {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col gap-2">
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleAvatarUpload}
                            accept="image/*"
                            className="hidden"
                        />
                        <Button
                            variant="outline"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploadingAvatar}
                        >
                            {isUploadingAvatar ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Upload className="mr-2 h-4 w-4" />
                            )}
                            Upload New Picture
                        </Button>
                        {currentUser?.avatar_url && (
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={handleAvatarDelete}
                                disabled={isDeletingAvatar}
                            >
                                {isDeletingAvatar ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                    <Trash2 className="mr-2 h-4 w-4" />
                                )}
                                Remove Picture
                            </Button>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <SettingsIcon />
                    <CardTitle>Blog Settings</CardTitle>
                </div>
                <CardDescription>Update your blog's name, description, and website URL.</CardDescription>
            </CardHeader>
             <Form {...siteSettingsForm}>
              <form onSubmit={siteSettingsForm.handleSubmit(onSiteSettingsSubmit)}>
                <CardContent className="space-y-4">
                    <FormField
                        control={siteSettingsForm.control}
                        name="blogName"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Blog Name</FormLabel>
                                <FormControl><Input {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={siteSettingsForm.control}
                        name="blogDescription"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Blog Description</FormLabel>
                                <FormControl><Textarea {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={siteSettingsForm.control}
                        name="blogUrl"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Blog Website</FormLabel>
                                <FormControl><Input placeholder="https://example.com" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={siteSettingsForm.formState.isSubmitting}>
                      {siteSettingsForm.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                      Save Settings
                    </Button>
                </CardFooter>
              </form>
            </Form>
        </Card>
        
         <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Megaphone />
                    <CardTitle>Banner Settings</CardTitle>
                </div>
                <CardDescription>Manage the content of the site-wide expandable banner.</CardDescription>
            </CardHeader>
            <Form {...bannerForm}>
                <form onSubmit={bannerForm.handleSubmit(onBannerSubmit)}>
                    <CardContent className="space-y-4">
                         <FormField
                            control={bannerForm.control}
                            name="headline"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Headline</FormLabel>
                                    <FormControl><Input {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={bannerForm.control}
                            name="collapsedText"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Collapsed Text</FormLabel>
                                    <FormControl><Textarea {...field} rows={2}/></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={bannerForm.control}
                            name="expandedText"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Expanded Text</FormLabel>
                                    <FormControl><Textarea {...field} rows={3} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" disabled={bannerForm.formState.isSubmitting}>
                          {bannerForm.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                          Save Banner Settings
                        </Button>
                    </CardFooter>
                </form>
            </Form>
        </Card>

        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Palette />
                    <CardTitle>Appearance</CardTitle>
                </div>
                <CardDescription>Customize your blog's colors and fonts.</CardDescription>
            </CardHeader>
            <Form {...appearanceForm}>
            <form onSubmit={appearanceForm.handleSubmit(onAppearanceSubmit)}>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                    control={appearanceForm.control}
                    name="primaryColor"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Primary Color</FormLabel>
                        <FormControl>
                            <Input placeholder="240 40% 50%" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={appearanceForm.control}
                    name="backgroundColor"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Background Color</FormLabel>
                        <FormControl>
                            <Input placeholder="240 100% 98%" {...field} />
                        </FormControl>
                         <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={appearanceForm.control}
                    name="accentColor"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Accent Color</FormLabel>
                        <FormControl>
                            <Input placeholder="240 60% 94%" {...field} />
                        </FormControl>
                         <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                        control={appearanceForm.control}
                        name="headlineFont"
                        render={({ field }) => (
                            <FormItem>
                            <div className="flex items-center gap-2">
                                <Type />
                                <FormLabel>Headline Font</FormLabel>
                            </div>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a font" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                <SelectItem value="Playfair Display">Playfair Display</SelectItem>
                                <SelectItem value="PT Sans">PT Sans</SelectItem>
                                <SelectItem value="serif">Serif</SelectItem>
                                <SelectItem value="sans-serif">Sans-Serif</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={appearanceForm.control}
                        name="bodyFont"
                        render={({ field }) => (
                            <FormItem>
                            <div className="flex items-center gap-2">
                                <Type />
                                <FormLabel>Body Font</FormLabel>
                            </div>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a font" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                 <SelectItem value="PT Sans">PT Sans</SelectItem>
                                <SelectItem value="Playfair Display">Playfair Display</SelectItem>
                                 <SelectItem value="sans-serif">Sans-Serif</SelectItem>
                                <SelectItem value="serif">Serif</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
                <Button type="submit" disabled={appearanceForm.formState.isSubmitting}>
                  {appearanceForm.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                  Save Appearance
                </Button>
            </CardFooter>
            </form>
            </Form>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Theme</CardTitle>
                <CardDescription>Switch between light and dark mode for the admin panel.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center justify-between">
                    <Label>Toggle Theme</Label>
                    <ThemeToggle />
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
