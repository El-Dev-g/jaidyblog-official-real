import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/backups - Fetch all backups
export async function GET() {
  const supabase = await createClient();
  
  const { data: backups, error } = await supabase
    .from('backups')
    .select('*')
    .order('createdAt', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(backups);
}

// POST /api/backups - Create a new backup
export async function POST() {
  const supabase = await createClient();
  
  const newBackupData = {
    status: 'In Progress' as const,
    size: '---',
    files: 0,
  };

  const { data: newBackup, error: insertError } = await supabase
    .from('backups')
    .insert(newBackupData)
    .select()
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  // Simulate backup process asynchronously without blocking the response
  setTimeout(async () => {
    const completedBackupData = {
      status: 'Completed' as const,
      size: `${(Math.random() * 5 + 15).toFixed(1)} MB`,
      files: Math.floor(Math.random() * 100 + 300),
    };
    const supabaseUpdate = await createClient();
    await supabaseUpdate
      .from('backups')
      .update(completedBackupData)
      .eq('id', newBackup.id);
  }, 5000); // 5-second delay to simulate backup

  return NextResponse.json(newBackup, { status: 202 });
}
