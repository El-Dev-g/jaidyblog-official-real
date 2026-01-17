import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import type { MediaAsset } from '@/lib/types';


// GET /api/media - Fetch all media assets from Supabase Storage
export async function GET() {
  const supabase = await createClient();

  const { data: files, error } = await supabase.storage.from('media').list('uploads', {
      limit: 100,
      offset: 0,
      sortBy: { column: 'created_at', order: 'desc' },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!files) {
    return NextResponse.json([]);
  }

  const mediaAssets: MediaAsset[] = files
    .filter(file => file.name !== '.emptyFolderPlaceholder')
    .map(file => {
        const { data: publicUrlData } = supabase.storage.from('media').getPublicUrl(`uploads/${file.name}`);
        const url = publicUrlData.publicUrl;
        let type: 'image' | 'video' | 'audio' = 'image';
        if (file.metadata?.mimetype?.startsWith('video')) {
            type = 'video';
        } else if (file.metadata?.mimetype?.startsWith('audio')) {
            type = 'audio';
        }
        
        return {
            id: url,
            url: url,
            description: file.name,
            type: type,
            hint: 'user upload'
        };
  });
  
  return NextResponse.json(mediaAssets);
}

// POST /api/media - Upload a new media asset
export async function POST(request: Request) {
  const supabase = await createClient();
  const formData = await request.formData();
  const file = formData.get('file') as File;

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }

  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const filePath = `uploads/${Date.now()}_${sanitizedName}`;
  const { error: uploadError } = await supabase.storage
    .from('media')
    .upload(filePath, file, { contentType: file.type });

  if (uploadError) {
    return NextResponse.json(
      { error: uploadError.message },
      { status: 500 }
    );
  }

  const { data } = supabase.storage.from('media').getPublicUrl(filePath);

  const newMediaAsset: MediaAsset = {
    id: data.publicUrl,
    description: file.name,
    url: data.publicUrl,
    type: file.type.startsWith('image')
      ? 'image'
      : file.type.startsWith('video')
      ? 'video'
      : 'audio',
    hint: 'custom upload',
  };

  return NextResponse.json(newMediaAsset, { status: 201 });
}
