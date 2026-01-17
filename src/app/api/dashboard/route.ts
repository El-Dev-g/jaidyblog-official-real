import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabase = await createClient();

  try {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    
    let adminName = 'Admin';
    if (authUser) {
      const { data: userData } = await supabase
        .from('users')
        .select('name')
        .eq('id', authUser.id)
        .single();
      if (userData?.name) {
        adminName = userData.name;
      }
    }

    const postsPromise = supabase
      .from('posts')
      .select('*, author:users(*)')
      .order('published_at', { ascending: false });
      
    const usersPromise = supabase.from('users').select('*', { count: 'exact' });

    const [
      { data: postsData, error: postsError },
      { count: userCount, error: usersError },
    ] = await Promise.all([postsPromise, usersPromise]);

    if (postsError) throw postsError;
    if (usersError) throw usersError;
    
    const allPosts = postsData || [];
    const totalUsers = userCount || 0;

    const totalViews = allPosts.reduce((acc, post) => acc + (post.comments_count || 0) + (post.likes || 0), 0);
    const engagement = allPosts.reduce((acc, post) => acc + (post.likes || 0) + (post.comments_count || 0), 0);

    const recentPosts = allPosts.slice(0, 5).map(post => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      status: post.status,
      publishedAt: post.published_at,
      category: post.category,
      imageUrl: post.image_url,
      imageHint: post.image_hint,
      featured: post.featured,
      author: post.author ? {
        id: post.author.id,
        name: post.author.name,
        email: post.author.email,
        avatar: post.author.avatar,
      } : null,
    }));

    const dashboardData = {
      recentPosts,
      stats: {
        totalViews: totalViews,
        totalReaders: totalUsers,
        engagement: engagement,
        totalPosts: allPosts.length,
      },
      adminName,
    };

    return NextResponse.json(dashboardData);

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Dashboard API Error:', errorMessage);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
