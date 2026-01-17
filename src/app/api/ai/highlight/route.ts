import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { ai } from '@/ai/genkit';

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

    const { text } = await ai.generate({
      prompt: `Extract the most important quotes and key passages from this article that readers should highlight. Select 3-5 passages that capture the essence of the article.

Article: "${title}"

Content:
${content}

Return the highlights in this JSON format:
[
  {"text": "exact quote from article", "reason": "why this is important"},
  ...
]

Only return valid JSON array, no other text.`,
    });

    let highlights;
    try {
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      highlights = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
    } catch {
      highlights = [];
    }

    return NextResponse.json({ highlights });
  } catch (error) {
    console.error('Highlight error:', error);
    return NextResponse.json({ error: 'Failed to extract highlights' }, { status: 500 });
  }
}
