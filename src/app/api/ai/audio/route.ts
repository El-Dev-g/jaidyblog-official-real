import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

const { data: subscription } = await supabase
        .from('subscriptions')
        .select('status')
        .eq('user_id', user.id)
        .in('status', ['Active', 'active', 'Trialing', 'trialing', 'Cancelling', 'cancelling'])
        .single();

    if (!subscription) {
      return NextResponse.json({ error: 'Premium subscription required' }, { status: 403 });
    }

    const { content, title } = await request.json();

    if (!content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    const plainText = content
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const textToRead = `${title}. ${plainText}`;

    return NextResponse.json({ 
      text: textToRead,
      message: 'Use browser speech synthesis to read aloud'
    });
  } catch (error) {
    console.error('Audio error:', error);
    return NextResponse.json({ error: 'Failed to generate audio' }, { status: 500 });
  }
}
