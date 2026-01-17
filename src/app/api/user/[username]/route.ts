'use server';

import {NextResponse} from 'next/server';
import {LinkInBioData} from '@/contexts/link-in-bio-context';
import { createClient } from '@/utils/supabase/server';
import slugify from 'slugify';

export async function GET(
  req: Request,
  {params}: {params: Promise<{username: string}>}
) {
  const { username: rawUsername } = await params;
  const supabase = await createClient();
  const username = rawUsername.toLowerCase();

  const { data: users, error: userError } = await supabase.from('users').select('*');

  if (userError) {
      return NextResponse.json({error: 'Database error'}, {status: 500});
  }

  const user = users.find(u => slugify(u.name, { lower: true, strict: true }) === username);

  if (!user) {
      return NextResponse.json({error: 'User not found'}, {status: 404});
  }
  
  // In a real app, this data would be in a separate table linked to the user.
  // For now, we'll construct it from user data and some defaults.
  const data: Omit<LinkInBioData, 'domain'> = {
    avatarUrl: user.avatar,
    name: user.name,
    description: `Writer, designer, and tech enthusiast. Welcome to my corner of the internet.`,
    links: [
        {id: '1', title: 'My Latest Blog Post', url: '#'},
        {id: '2', title: 'Follow me on Twitter', url: '#'},
        {id: '3', title: 'Portfolio Website', url: '#'},
    ],
    layout: 'stack',
  };


  return NextResponse.json(data);
}
