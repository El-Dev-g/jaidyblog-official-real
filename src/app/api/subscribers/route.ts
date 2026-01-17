import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

async function syncWithMailchimp(email: string) {
  const supabase = await createClient();
  const { data: settings } = await supabase
    .from('settings')
    .select('settings_data')
    .single();

  const integrations = settings?.settings_data?.integrations || [];
  const mailchimp = integrations.find((i: any) => i.id === 'mailchimp');

  if (mailchimp?.connected && mailchimp.credentials?.apiKey && mailchimp.credentials?.listId) {
    const { apiKey, listId } = mailchimp.credentials;
    const datacenter = apiKey.split('-')[1];
    const url = `https://${datacenter}.api.mailchimp.com/3.0/lists/${listId}/members`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${Buffer.from(`any:${apiKey}`).toString('base64')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email_address: email,
          status: 'subscribed',
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Mailchimp API error:', errorData);
      } else {
        console.log('Successfully synced with Mailchimp');
      }
    } catch (error) {
      console.error('Failed to sync with Mailchimp:', error);
    }
  }
}

// GET /api/subscribers - Fetch all subscribers
export async function GET() {
  const supabase = await createClient();
  const { data: subscribers, error } = await supabase
    .from('subscribers')
    .select('*');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(subscribers);
}

// POST /api/subscribers - Add a new subscriber
export async function POST(request: Request) {
  const supabase = await createClient();
  const { email } = await request.json();

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json(
      { error: 'A valid email is required' },
      { status: 400 }
    );
  }

  const { data: newSubscriber, error } = await supabase
    .from('subscribers')
    .insert([{ email, subscribedAt: new Date().toISOString() }])
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      // Handle unique constraint violation (duplicate email)
      return NextResponse.json(
        { error: 'Email is already subscribed' },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Real-time sync with Mailchimp if enabled
  await syncWithMailchimp(email);

  return NextResponse.json(newSubscriber, { status: 201 });
}
