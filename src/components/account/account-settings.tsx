'use client';

import { useState, useRef } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import type { User } from '@/lib/types';
import { Loader2, Upload, X } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function AccountSettings({ user, onUserUpdate }: { user: User; onUserUpdate?: (user: User) => void }) {
    const { toast } = useToast();
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [name, setName] = useState(user.name);
    const [email, setEmail] = useState(user.email);
    const [avatar, setAvatar] = useState(user.avatar || 'avatar1');
    const [avatarUrl, setAvatarUrl] = useState(user.avatar_url || '');
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const avatarOptions = PlaceHolderImages.filter(img => img.id.startsWith('avatar'));
    const displayAvatarUrl = avatarUrl || PlaceHolderImages.find(p => p.id === avatar)?.url;

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            toast({ variant: 'destructive', title: 'Invalid file', description: 'Please upload an image file.' });
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            toast({ variant: 'destructive', title: 'File too large', description: 'Please upload an image smaller than 2MB.' });
            return;
        }

        setIsUploading(true);
        try {
            const supabase = createClient();
            const fileExt = file.name.split('.').pop();
            const fileName = `${user.id}/${Date.now()}.${fileExt}`;

            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(fileName, file, { upsert: true });

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(fileName);

            setAvatarUrl(publicUrl);
            setAvatar('');
            toast({ title: 'Image uploaded', description: 'Your profile picture has been uploaded.' });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Upload failed', description: (error as Error).message });
        } finally {
            setIsUploading(false);
        }
    };

    const handleRemoveCustomAvatar = () => {
        setAvatarUrl('');
        setAvatar('avatar1');
    };

    const handleAvatarSelect = (imgId: string) => {
        setAvatar(imgId);
        setAvatarUrl('');
    };

    const handleSettingsSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const res = await fetch('/api/users/me', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, avatar, avatar_url: avatarUrl }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to update profile');
            }

            const updatedUser = await res.json();
            onUserUpdate?.({ ...user, ...updatedUser, avatar, avatar_url: avatarUrl });
            
            toast({
                title: "Settings Saved",
                description: "Your profile information has been updated.",
            });
        } catch (error) {
            toast({
                variant: 'destructive',
                title: "Error",
                description: (error as Error).message,
            });
        } finally {
            setIsSaving(false);
        }
    }

    const handlePasswordReset = async () => {
        const supabase = createClient();
        const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
            redirectTo: `${window.location.origin}/auth/callback?next=/account/settings`,
        });

        if (error) {
            toast({
                variant: 'destructive',
                title: "Error",
                description: error.message,
            });
        } else {
            toast({
                title: "Password Reset Email Sent",
                description: "Check your email for a link to reset your password.",
            });
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Account Settings</CardTitle>
                <CardDescription>Manage your profile, email, and password settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <form onSubmit={handleSettingsSave} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Profile Picture</Label>
                        <div className="flex items-start gap-4">
                            <div className="relative">
                                <Avatar className="h-20 w-20">
                                    <AvatarImage src={displayAvatarUrl} alt={name} />
                                    <AvatarFallback>{name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                {avatarUrl && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveCustomAvatar}
                                        className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-0.5"
                                    >
                                        <X className="h-3 w-3" />
                                    </button>
                                )}
                            </div>
                            <div className="flex-1 space-y-3">
                                <div>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileUpload}
                                        className="hidden"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={isUploading}
                                    >
                                        {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                                        Upload Photo
                                    </Button>
                                    <p className="text-xs text-muted-foreground mt-1">Max 2MB, JPG or PNG</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground mb-2">Or choose an avatar:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {avatarOptions.map((img) => (
                                            <button
                                                key={img.id}
                                                type="button"
                                                onClick={() => handleAvatarSelect(img.id)}
                                                className={`rounded-full border-2 p-0.5 transition-all ${!avatarUrl && avatar === img.id ? 'border-primary ring-2 ring-primary/20' : 'border-transparent hover:border-muted-foreground/30'}`}
                                            >
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={img.url} alt={img.description} />
                                                    <AvatarFallback>?</AvatarFallback>
                                                </Avatar>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input 
                            id="name" 
                            value={name} 
                            onChange={(e) => setName(e.target.value)} 
                            required 
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input 
                            id="email" 
                            type="email" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                            required 
                        />
                    </div>
                    <Button type="submit" disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                    </Button>
                </form>

                <div className="space-y-4 pt-6 border-t">
                     <div className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                            <Label htmlFor="newsletter" className="text-base font-medium">Newsletter Subscription</Label>
                            <p className="text-sm text-muted-foreground">Receive updates and new posts by email.</p>
                        </div>
                         <Switch id="newsletter" defaultChecked/>
                    </div>
                </div>

                <div className="space-y-4 pt-6 border-t">
                    <h4 className="font-medium">Password</h4>
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">Request a password reset link.</p>
                        <Button variant="outline" onClick={handlePasswordReset}>Reset Password</Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
