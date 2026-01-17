import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import type { User } from '@/lib/types';
import { Resend } from 'resend';


const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

function generateInviteToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function GET() {
  const supabase = await createClient();
  
  const { data: usersData, error } = await supabase.from('users').select('*, user_roles(*, roles(*))');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const users: User[] = usersData.map(user => ({
    ...user,
    roles: user.user_roles.map((ur: any) => ur.roles).filter(Boolean)
  }));


  return NextResponse.json(users);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { name, email, role_id } = await request.json();

  if (!name || !email || !role_id) {
    return NextResponse.json(
      { error: 'Name, email, and role_id are required' },
      { status: 400 }
    );
  }

  const { data: existingUser } = await supabase
    .from('users')
    .select('id')
    .eq('email', email)
    .single();

  if (existingUser) {
    return NextResponse.json(
      { error: 'A user with this email already exists' },
      { status: 409 }
    );
  }

  const { data: existingInvite } = await supabase
    .from('invitations')
    .select('id')
    .eq('email', email)
    .eq('status', 'pending')
    .single();

  if (existingInvite) {
    return NextResponse.json(
      { error: 'An invitation has already been sent to this email' },
      { status: 409 }
    );
  }

  const token = generateInviteToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const { data: invitation, error: inviteError } = await supabase
    .from('invitations')
    .insert({
      email,
      name,
      role_id,
      token,
      expires_at: expiresAt.toISOString(),
      status: 'pending',
    })
    .select()
    .single();

  if (inviteError) {
    return NextResponse.json({ error: inviteError.message }, { status: 500 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.headers.get('origin') || 'http://localhost:3000';
  const inviteUrl = `${baseUrl}/accept-invite?token=${token}`;

  if (resend) {
    try {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'noreply@resend.dev',
        to: email,
        subject: `You've been invited to join our team!`,
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>You're Invited!</title>
            </head>
            <body style="margin: 0; padding: 0; background-color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
              <table role="presentation" style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td align="center" style="padding: 40px 0;">
                    <table role="presentation" style="width: 100%; max-width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                      <tr>
                        <td style="padding: 40px 40px 20px 40px; text-align: center;">
                          <div style="width: 60px; height: 60px; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); border-radius: 12px; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
                            <span style="font-size: 28px;">✉️</span>
                          </div>
                          <h1 style="margin: 0 0 10px 0; font-size: 28px; font-weight: 700; color: #18181b;">You're Invited!</h1>
                          <p style="margin: 0; font-size: 16px; color: #71717a;">Join our team and start creating amazing content</p>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 20px 40px;">
                          <p style="margin: 0 0 20px 0; font-size: 16px; color: #3f3f46; line-height: 1.6;">
                            Hi <strong>${name}</strong>,
                          </p>
                          <p style="margin: 0 0 20px 0; font-size: 16px; color: #3f3f46; line-height: 1.6;">
                            You've been invited to join our blog as a contributor. Click the button below to accept your invitation and set up your account.
                          </p>
                          <div style="text-align: center; margin: 30px 0;">
                            <a href="${inviteUrl}" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: #ffffff; text-decoration: none; font-weight: 600; font-size: 16px; border-radius: 8px; box-shadow: 0 4px 14px rgba(99, 102, 241, 0.4);">
                              Accept Invitation
                            </a>
                          </div>
                          <p style="margin: 20px 0 0 0; font-size: 14px; color: #71717a; line-height: 1.6;">
                            This invitation will expire in 7 days. If you didn't expect this invitation, you can safely ignore this email.
                          </p>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 20px 40px; border-top: 1px solid #e4e4e7;">
                          <p style="margin: 0; font-size: 12px; color: #a1a1aa; text-align: center;">
                            If the button doesn't work, copy and paste this link into your browser:<br>
                            <a href="${inviteUrl}" style="color: #6366f1; word-break: break-all;">${inviteUrl}</a>
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </body>
          </html>
        `,
      });
    } catch (emailError) {
      console.error('Failed to send invitation email:', emailError);
    }
  }

  return NextResponse.json({
    id: invitation.id,
    name,
    email,
    status: 'invited',
    avatar: null,
    roles: [],
    inviteUrl: !resend ? inviteUrl : undefined,
  }, { status: 201 });
}
