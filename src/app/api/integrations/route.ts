
import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import integrationsData from '@/lib/integrations-data.json';

export async function GET() {
  const supabase = await createClient();
  
  const { data: settingsData } = await supabase
    .from('settings')
    .select('settings_data')
    .single();

  const savedIntegrations = settingsData?.settings_data?.integrations || {};

  const mergedIntegrations = integrationsData.map((integration: any) => {
    const saved = savedIntegrations[integration.id];
    if (saved) {
      return {
        ...integration,
        connected: saved.connected ?? integration.connected,
        enabled: saved.enabled ?? integration.enabled,
        name: saved.name ?? integration.name,
        credentials: saved.credentials,
      };
    }
    return integration;
  });

  return NextResponse.json(mergedIntegrations);
}
