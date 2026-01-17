
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, UploadCloud } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { uploadFile } from './actions';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [publicUrl, setPublicUrl] = useState<string | null>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPublicUrl(null);
    setFile(e.target.files?.[0] || null);
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) {
      toast({
        variant: 'destructive',
        title: 'No file selected',
        description: 'Please select a file to upload.',
      });
      return;
    }
    setUploading(true);

    const formData = new FormData();
    formData.append('file', file);

    const result = await uploadFile(formData);

    setUploading(false);

    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Upload failed',
        description: result.error,
      });
    } else if (result.publicUrl) {
      setPublicUrl(result.publicUrl);
      toast({
        title: 'Upload successful!',
        description: 'Your file has been uploaded.',
      });
    }
  };

  return (
    <Card className="w-full max-w-xl mx-auto">
      <CardHeader>
        <CardTitle>Supabase Storage Upload</CardTitle>
        <CardDescription>
          A simple page to test file uploads to your 'Jaidyblog' bucket.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file-upload">Select a file</Label>
            <Input id="file-upload" type="file" onChange={handleFileChange} />
          </div>

          <Button type="submit" disabled={uploading || !file}>
            {uploading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <UploadCloud className="mr-2 h-4 w-4" />
            )}
            {uploading ? 'Uploading...' : 'Upload'}
          </Button>
        </form>

        {publicUrl && (
          <div className="mt-4 p-4 bg-secondary rounded-lg">
            <h4 className="font-semibold">✅ File uploaded:</h4>
            <Link
              href={publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary break-all hover:underline"
            >
              {publicUrl}
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
