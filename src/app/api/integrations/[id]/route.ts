import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const config = await request.json();

  const { data: existing } = await supabase
    .from('integrations')
    .select()
    .eq('type', id)
    .single();

  if (existing) {
    const { error } = await supabase
      .from('integrations')
      .update({ config, enabled: true, connected: true, updated_at: new Date().toISOString() })
      .eq('type', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  } else {
    const { error } = await supabase
      .from('integrations')
      .insert({
        name: id,
        type: id,
        config,
        enabled: true,
        connected: true,
      });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  return NextResponse.json({ success: true, message: `${id} integration connected successfully` });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const data = await request.json();

  const { data: settingsData, error: fetchError } = await supabase
    .from('settings')
    .select('settings_data')
    .single();

  if (fetchError && fetchError.code !== 'PGRST116') {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  const existingSettings = settingsData?.settings_data || {};
  const existingIntegrations = existingSettings.integrations || {};

  const updatedIntegrations = {
    ...existingIntegrations,
    [id]: {
      ...existingIntegrations[id],
      ...data,
    },
  };

  const newSettingsData = {
    ...existingSettings,
    integrations: updatedIntegrations,
  };

  const { error: upsertError } = await supabase
    .from('settings')
    .upsert({ id: 1, settings_data: newSettingsData })
    .select()
    .single();

  if (upsertError) {
    return NextResponse.json({ error: upsertError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, id, ...data });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: settingsData } = await supabase
    .from('settings')
    .select('settings_data')
    .single();

  const existingSettings = settingsData?.settings_data || {};
  const existingIntegrations = existingSettings.integrations || {};

  const updatedIntegrations = {
    ...existingIntegrations,
    [id]: {
      connected: false,
      enabled: false,
      credentials: null,
    },
  };

  const newSettingsData = {
    ...existingSettings,
    integrations: updatedIntegrations,
  };

  const { error } = await supabase
    .from('settings')
    .upsert({ id: 1, settings_data: newSettingsData });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, message: `${id} integration disconnected` });
}
