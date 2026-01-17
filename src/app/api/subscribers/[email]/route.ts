import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// DELETE /api/subscribers/[email] - Delete a subscriber
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ email: string }> }
) {
  const { email: encodedEmail } = await params;
  const supabase = await createClient();
  
  const email = decodeURIComponent(encodedEmail);
  
  const { error } = await supabase
    .from('subscribers')
    .delete()
    .eq('email', email);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }
  
  return NextResponse.json({ message: 'Subscriber deleted successfully' });
}
