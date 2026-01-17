
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { email, apiKey } = await request.json();

  if (!email || !apiKey) {
    return NextResponse.json({ error: 'Email and API Key are required' }, { status: 400 });
  }

  // In a real app, you would use the Mailchimp API to add the subscriber.
  // For this demo, we'll just log the action and return a success message.
  console.log(`(Simulated) Adding ${email} to Mailchimp audience with API key: ${apiKey.slice(0, 5)}...`);

  if (email.includes('fail')) {
    return NextResponse.json({ error: 'Failed to subscribe to Mailchimp (Simulated)' }, { status: 500 });
  }

  return NextResponse.json({ message: 'Successfully subscribed to newsletter via Mailchimp.' });
}
