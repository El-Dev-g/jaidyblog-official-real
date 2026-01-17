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

    const { content, title, category } = await request.json();

    if (!content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    const { text } = await ai.generate({
      prompt: `Based on this article, suggest related topics and concepts that readers might want to explore further. Provide context and learning paths.

Article: "${title}"
Category: ${category}

Content:
${content}

Return suggestions in this JSON format:
[
  {
    "topic": "topic name",
    "description": "brief description of why this is relevant",
    "searchQuery": "suggested search query to learn more"
  },
  ...
]

Provide 5-6 related topics. Only return valid JSON array, no other text.`,
    });

    let topics;
    try {
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      topics = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
    } catch {
      topics = [];
    }

    return NextResponse.json({ topics });
  } catch (error) {
    console.error('Related topics error:', error);
    return NextResponse.json({ error: 'Failed to generate related topics' }, { status: 500 });
  }
}
