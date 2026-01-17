import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import slugify from 'slugify';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: post, error } = await supabase
    .from('posts')
    .select('*, author:users(*)')
    .eq('id', id)
    .single();

  if (error || !post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }

  const mappedPost = {
    id: post.id,
    title: post.title,
    slug: post.slug,
    content: post.content,
    category: post.category,
    status: post.status,
    publishedAt: post.published_at,
    imageUrl: post.image_url,
    imageHint: post.image_hint,
    tags: post.tags,
    comments: post.comments_count,
    likes: post.likes,
    featured: post.featured,
    premium: post.premium,
    featuredImage: post.featured_image_url ? {
      url: post.featured_image_url,
      alt: post.featured_image_alt || post.title,
    } : null,
    seo: {
      title: post.seo_title || post.title,
      metaDescription: post.seo_meta_description || '',
    },
    createdAt: post.created_at,
    updatedAt: post.updated_at,
    author: post.author ? {
      id: post.author.id,
      name: post.author.name,
      email: post.author.email,
      avatar: post.author.avatar,
    } : null,
  };

  return NextResponse.json(mappedPost);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const postData = await request.json();

  const { author, ...rest } = postData;

  const updateData: Record<string, any> = {};
  
  if (rest.title !== undefined) {
    updateData.title = rest.title;
    updateData.slug = slugify(rest.title, { lower: true, strict: true });
  }
  if (rest.content !== undefined) updateData.content = rest.content;
  if (rest.category !== undefined) updateData.category = rest.category;
  if (rest.status !== undefined) {
    updateData.status = rest.status;
    if (rest.status === 'Published' && !rest.publishedAt) {
      updateData.published_at = new Date().toISOString();
    }
  }
  if (rest.publishedAt !== undefined) updateData.published_at = rest.publishedAt;
  if (rest.imageUrl !== undefined) updateData.image_url = rest.imageUrl;
  if (rest.imageHint !== undefined) updateData.image_hint = rest.imageHint;
  if (rest.tags !== undefined) {
    updateData.tags = typeof rest.tags === 'string' 
      ? rest.tags.split(',').map((t: string) => t.trim()) 
      : rest.tags;
  }
  if (rest.featured !== undefined) updateData.featured = rest.featured;
  if (rest.premium !== undefined) updateData.premium = rest.premium;
  if (rest.featuredImageUrl !== undefined) updateData.featured_image_url = rest.featuredImageUrl;
  if (rest.featuredImageAlt !== undefined) updateData.featured_image_alt = rest.featuredImageAlt;
  if (rest.seoTitle !== undefined) updateData.seo_title = rest.seoTitle;
  if (rest.seoMetaDescription !== undefined) updateData.seo_meta_description = rest.seoMetaDescription;

  updateData.updated_at = new Date().toISOString();

  const { data: updatedPost, error } = await supabase
    .from('posts')
    .update(updateData)
    .eq('id', id)
    .select('*, author:users(*)')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const mappedPost = {
    id: updatedPost.id,
    title: updatedPost.title,
    slug: updatedPost.slug,
    content: updatedPost.content,
    category: updatedPost.category,
    status: updatedPost.status,
    publishedAt: updatedPost.published_at,
    imageUrl: updatedPost.image_url,
    imageHint: updatedPost.image_hint,
    tags: updatedPost.tags,
    comments: updatedPost.comments_count,
    likes: updatedPost.likes,
    featured: updatedPost.featured,
    premium: updatedPost.premium,
    featuredImage: updatedPost.featured_image_url ? {
      url: updatedPost.featured_image_url,
      alt: updatedPost.featured_image_alt || updatedPost.title,
    } : null,
    seo: {
      title: updatedPost.seo_title || updatedPost.title,
      metaDescription: updatedPost.seo_meta_description || '',
    },
    createdAt: updatedPost.created_at,
    updatedAt: updatedPost.updated_at,
    author: updatedPost.author ? {
      id: updatedPost.author.id,
      name: updatedPost.author.name,
      email: updatedPost.author.email,
      avatar: updatedPost.author.avatar,
    } : null,
  };

  return NextResponse.json(mappedPost);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { error } = await supabase.from('posts').delete().eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json({ message: 'Post deleted successfully' });
}
