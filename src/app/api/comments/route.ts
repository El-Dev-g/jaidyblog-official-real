import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import { moderateComment } from '@/ai/flows/moderate-comment';

// GET /api/comments - Fetches all comments
export async function GET() {
  const supabase = await createClient();
  const { data: comments, error } = await supabase
    .from('comments')
    .select('*');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(comments);
}

// POST /api/comments - Create a new comment
export async function POST(request: Request) {
  const supabase = await createClient();
  const { text, author, post, avatar } = await request.json();

  if (!text || !author || !post) {
    return NextResponse.json(
      { error: 'Text, author, and post are required' },
      { status: 400 }
    );
  }

  // Moderate the comment using AI before saving
  const moderationResult = await moderateComment({ author, commentText: text });
  const status = moderationResult.status || 'Pending'; // Default to Pending if AI fails

  const { data: newComment, error } = await supabase
    .from('comments')
    .insert([{ text, author, post, avatar, status }])
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(newComment, { status: 201 });
}
