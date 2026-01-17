import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { createClient } from '@/utils/supabase/server';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body;

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, email, and message are required' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    
    await supabase.from('contact_submissions').insert({
      name,
      email,
      subject: subject || 'No subject',
      message,
      created_at: new Date().toISOString(),
    });

    const adminEmail = process.env.ADMIN_EMAIL || 'contact@jaidyblog.com';

    try {
      await resend.emails.send({
        from: 'Jaidyblog Contact <onboarding@resend.dev>',
        to: [adminEmail],
        replyTo: email,
        subject: subject || `New Contact Form Submission from ${name}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px;">New Contact Form Submission</h2>
            <div style="padding: 20px 0;">
              <p><strong>Name:</strong> ${name}</p>
              <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
              <p><strong>Subject:</strong> ${subject || 'No subject'}</p>
              <div style="margin-top: 20px;">
                <strong>Message:</strong>
                <p style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; white-space: pre-wrap;">${message}</p>
              </div>
            </div>
            <hr style="border: none; border-top: 1px solid #eee;" />
            <p style="color: #666; font-size: 12px;">This message was sent from the Jaidyblog contact form.</p>
          </div>
        `,
      });
    } catch (emailError) {
      console.log('Email sending skipped (domain not verified):', emailError);
    }

    return NextResponse.json({ success: true, message: 'Message received successfully' });
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
