import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/backups/[id] - Fetch a single backup's status
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  
  const { data: backup, error } = await supabase
    .from('backups')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    return NextResponse.json({ error: 'Backup not found' }, { status: 404 });
  }

  return NextResponse.json(backup);
}

// POST /api/backups/[id]/restore - Restore from a backup
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const supabase = await createClient();
    
    const { data: backup, error } = await supabase
        .from('backups')
        .select('status')
        .eq('id', id)
        .single();

    if (error || !backup) {
        return NextResponse.json({ error: 'Backup not found' }, { status: 404 });
    }

    if (backup.status !== 'Completed') {
        return NextResponse.json({ error: 'Cannot restore from an incomplete backup' }, { status: 400 });
    }
    
    console.log(`Restore from backup ${id} initiated (simulated).`);

    return NextResponse.json({ message: `Restore from backup ${id} initiated.` });
}
