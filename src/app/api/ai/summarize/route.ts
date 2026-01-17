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
      prompt: `Summarize the following article titled "${title}" in 3-5 concise bullet points. Focus on the key takeaways and main arguments. Keep each point clear and actionable.

Article content:
${content}

Provide the summary as bullet points starting with "•"`,
    });

    return NextResponse.json({ summary: text });
  } catch (error) {
    console.error('Summarize error:', error);
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 });
  }
}
