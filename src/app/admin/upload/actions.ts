'use server';

import { createClient } from '@/utils/supabase/server';

export async function uploadFile(formData: FormData): Promise<{ publicUrl?: string; error?: string }> {
  const file = formData.get('file') as File | null;

  if (!file) {
    return { error: 'No file provided' };
  }

  const supabase = await createClient();

  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
  const filePath = `uploads/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('Jaidyblog')
    .upload(filePath, file);

  if (uploadError) {
    return { error: uploadError.message };
  }

  const { data } = supabase.storage.from('Jaidyblog').getPublicUrl(filePath);

  return { publicUrl: data.publicUrl };
}
