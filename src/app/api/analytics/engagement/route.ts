import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/analytics/engagement - Fetch aggregate engagement data
export async function GET() {
  const supabase = await createClient();

  try {
    const { data: posts, error: postsError } = await supabase
      .from('posts')
      .select('likes, comments');

    if (postsError) throw postsError;

    const { count: totalComments, error: commentsError } = await supabase
      .from('comments')
      .select('*', { count: 'exact', head: true });

    if (commentsError) throw commentsError;

    const totalLikes = posts.reduce((acc, post) => acc + (post.likes || 0), 0);

    return NextResponse.json({
      likes: totalLikes,
      comments: totalComments || 0,
    });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Engagement API Error:', errorMessage);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
