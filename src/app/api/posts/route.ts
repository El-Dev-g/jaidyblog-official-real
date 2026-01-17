import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import slugify from 'slugify';

export async function GET() {
  const supabase = await createClient();
  const { data: posts, error } = await supabase
    .from('posts')
    .select('*, author:users(*)')
    .order('published_at', { ascending: false });

  if (error) {
    console.error('Supabase error fetching posts:', error.message);
    return NextResponse.json({ error: `Supabase error: ${error.message}` }, { status: 500 });
  }
  
  if (!posts) {
    return NextResponse.json({ error: 'No posts found. The posts table might be empty or missing.' }, { status: 404 });
  }

  const mappedPosts = posts.map(post => ({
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
        avatar_url: post.author.avatar_url,
      } : null,
  }));

  return NextResponse.json(mappedPosts);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const postData = await request.json();

  if (!postData.title || !postData.content) {
    return NextResponse.json(
      { error: 'Title and content are required' },
      { status: 400 }
    );
  }
  
  const { data: sessionData, error: sessionError } = await supabase.auth.getUser();
  if (sessionError || !sessionData.user) {
    return NextResponse.json({ error: 'You must be logged in to create a post.' }, { status: 401 });
  }


  const statusMap: Record<string, string> = {
    'published': 'Published',
    'draft': 'Draft',
    'scheduled': 'Scheduled',
  };
  const normalizedStatus = statusMap[postData.status?.toLowerCase()] || postData.status || 'Draft';

  const newPost = {
    title: postData.title,
    slug: slugify(postData.title, { lower: true, strict: true }),
    content: postData.content,
    author_id: sessionData.user.id,
    category: postData.category || 'General',
    status: normalizedStatus,
    published_at: normalizedStatus === 'Published' ? new Date().toISOString() : (postData.publishedAt || null),
    image_url: postData.imageUrl || null,
    image_hint: postData.imageHint || null,
    tags: postData.tags ? (typeof postData.tags === 'string' ? postData.tags.split(',').map((t: string) => t.trim()) : postData.tags) : [],
    featured: postData.featured || false,
    premium: postData.premium || false,
    featured_image_url: postData.featuredImageUrl || null,
    featured_image_alt: postData.featuredImageAlt || null,
    seo_title: postData.seoTitle || null,
    seo_meta_description: postData.seoMetaDescription || null,
  };

  const { data: createdPost, error } = await supabase
    .from('posts')
    .insert(newPost)
    .select()
    .single();

  if (error) {
    console.error('Post creation error:', error);
    return NextResponse.json({ error: error.message, details: error }, { status: 500 });
  }

  return NextResponse.json(createdPost, { status: 201 });
}
