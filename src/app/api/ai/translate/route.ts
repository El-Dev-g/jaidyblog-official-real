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

    const { content, title, targetLanguage } = await request.json();

    if (!content || !targetLanguage) {
      return NextResponse.json({ error: 'Content and target language are required' }, { status: 400 });
    }

    const { text } = await ai.generate({
      prompt: `Translate the following article to ${targetLanguage}. Maintain the original meaning, tone, and formatting. Keep any technical terms accurate.

Title: ${title}

Content:
${content}

Provide the translation with the translated title first, then the content.`,
    });

    return NextResponse.json({ translation: text });
  } catch (error) {
    console.error('Translate error:', error);
    return NextResponse.json({ error: 'Failed to translate' }, { status: 500 });
  }
}
