import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';

// Initialize Clients
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { accessKey, to, subject, html, fromName, replyTo } = body; // Destructure replyTo here

    // Validation
    if (!accessKey || !to || !subject || !html || !fromName) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Atomic Transaction: Check Key & Deduct Credit
    const { data: rpcData, error: rpcError } = await supabase.rpc('deduct_credit', {
      key_input: accessKey
    });

    if (rpcError) {
      console.error('Database Error:', rpcError);
      return NextResponse.json({ error: 'System Validation Failed' }, { status: 500 });
    }

    const result = rpcData[0]; 

    if (!result || !result.success) {
      return NextResponse.json(
        { error: result?.message || 'Invalid Key or No Credits' },
        { status: 403 }
      );
    }

    // Send Email via Resend
    const { data: emailData, error: emailError } = await resend.emails.send({
      from: `${fromName} <admin@priority-send-app.com>`, // Reminder: Change to verified domain later
      to: [to],
      replyTo: replyTo, // FIXED: Changed from reply_to to replyTo
      subject: subject,
      html: html,
    });

    if (emailError) {
      console.error('Resend Error:', emailError);
      return NextResponse.json({ error: 'Email Provider Error' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      remaining_credits: result.remaining_credits,
      message_id: emailData?.id
    });

  } catch (err: unknown) { // FIXED: Use unknown instead of any
    const errorMessage = err instanceof Error ? err.message : 'Internal Server Error';
    console.error('Server Error:', errorMessage);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
