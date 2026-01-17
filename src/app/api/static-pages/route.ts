import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('settings')
    .select('settings_data')
    .single();

  const defaultStaticPages = {
    about: 'Welcome to Jaidyblog, your favorite place for content.',
    contact: 'We\'d love to hear from you! Whether you have a question, feedback, or just want to say hello, feel free to reach out using the form below.',
    terms: 'By using this site, you agree to our terms...',
    privacy: 'We respect your privacy...',
    socialLinks: [
      { platform: 'Twitter', url: 'https://twitter.com/your-profile' },
      { platform: 'LinkedIn', url: 'https://linkedin.com/in/your-profile' },
    ],
    contactInfo: {
      email: 'contact@jaidyblog.com',
      phone: '+1 (555) 123-4567',
      address: '123 Blog Street, Content City, CC 12345',
      hours: 'Monday - Friday: 9AM - 5PM EST',
    },
  };

  if (error || !data) {
    return NextResponse.json(defaultStaticPages);
  }

  return NextResponse.json(data.settings_data?.staticPages || defaultStaticPages);
}
