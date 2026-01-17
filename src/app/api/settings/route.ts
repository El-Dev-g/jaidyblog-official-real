import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/settings - Fetches all settings
export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('settings')
    .select('settings_data')
    .single();

  if (error || !data) {
    // If no settings exist, return a default structure
    return NextResponse.json({
      site: {
        blogName: 'Jaidyblog',
        blogDescription: 'A modern admin panel for managing your blog.',
        blogUrl: 'https://example.com',
      },
      banner: {
        headline: 'Special Offer!',
        collapsedText: ' Get 50% off premium access.',
        expandedText:
          ' Subscribe today and get 50% off your first year. Unlock all premium content and enjoy an ad-free experience.',
      },
      appearance: {
        primaryColor: '240 40% 50%',
        backgroundColor: '240 100% 98%',
        accentColor: '240 60% 94%',
        headlineFont: 'Playfair Display',
        bodyFont: 'PT Sans',
      },
      seo: {
        titleTemplate: '%post_title% | Jaidyblog',
        defaultMetaDescription:
          'A modern admin panel for managing your blog, built with Next.js and ShadCN UI.',
        defaultSocialImage: '',
        autoGenerateSitemap: true,
        discourageSearchEngines: false,
      },
      paywall: {
        enabled: false,
        freeArticlesCount: 3,
        paywallMessageTitle: 'Unlock Premium Content',
        paywallMessageBody:
          'You have reached your limit of free articles. Subscribe for unlimited access.',
        paymentProvider: 'stripe',
        premiumArticles: [],
      },
      staticPages: {
        about: 'Welcome to Jaidyblog, your favorite place for content.',
        contact: 'You can reach us at contact@jaidyblog.com',
        terms: 'By using this site, you agree to our terms...',
        privacy: 'We respect your privacy...',
        socialLinks: [
          { platform: 'Twitter', url: 'https://twitter.com/your-profile' },
          { platform: 'LinkedIn', url: 'https://linkedin.com/in/your-profile' },
        ],
      },
    });
  }

  return NextResponse.json(data.settings_data);
}

// POST /api/settings - Update settings
export async function POST(request: Request) {
  const supabase = await createClient();
  const newSettingsData = await request.json();

  // Fetch existing settings first
  const { data: existingData, error: fetchError } = await supabase
    .from('settings')
    .select('settings_data')
    .single();

  let mergedSettings = newSettingsData;
  if (!fetchError && existingData) {
    mergedSettings = { ...existingData.settings_data, ...newSettingsData };
  }

  const { data, error } = await supabase
    .from('settings')
    .upsert({ id: 1, settings_data: mergedSettings }) // Assumes a single row with id=1 for settings
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data.settings_data);
}
