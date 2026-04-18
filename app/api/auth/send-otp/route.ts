import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'edge';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false },
});

export async function POST() {
  try {
    const reqHeaders = await headers();
    const ip = reqHeaders.get('cf-connecting-ip') || reqHeaders.get('x-real-ip') || 'Unknown IP';

    // 1. Rate Limiting Check (Custom via login_attempts table)
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count, error: countError } = await supabase
      .from('login_attempts')
      .select('*', { count: 'exact', head: true })
      .eq('ip_address', ip)
      .eq('action', 'send_otp')
      .gt('created_at', tenMinutesAgo);

    if (countError) {
      console.error('Rate limit check error:', countError);
    } else if (count && count >= 5) {
      return NextResponse.json({ error: 'Too many requests. Please try again in 10 minutes.' }, { status: 429 });
    }

    // 2. Fetch the hardcoded admin email
    const { data: config, error: configError } = await supabase
      .from('admin_config')
      .select('admin_email')
      .single();

    if (configError || !config?.admin_email) {
      console.error('Config fetch error:', configError);
      return NextResponse.json({ error: 'System configuration error' }, { status: 500 });
    }

    // 3. Log the attempt
    await supabase.from('login_attempts').insert({
      ip_address: ip,
      email: config.admin_email,
      action: 'send_otp'
    });

    // 4. Trigger Supabase Auth OTP
    const { error: authError } = await supabase.auth.signInWithOtp({
      email: config.admin_email,
      options: {
        shouldCreateUser: false, 
      },
    });

    if (authError) {
      console.error('Supabase OTP Error:', authError.message);
      return NextResponse.json({ error: 'Failed to dispatch OTP' }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'OTP dispatched.' });

  } catch (error) {
    console.error('Send OTP caught error:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Internal Server Error' 
    }, { status: 500 });
  }
}