
import { NextResponse } from 'next/server';

export async function GET() {
  // In a real application, this data would come from a database
  // that tracks page views and their sources.
  const trafficData = [
    { source: 'Google', visitors: 4567, fill: 'var(--color-google)' },
    { source: 'Social', visitors: 2134, fill: 'var(--color-social)' },
    { source: 'Direct', visitors: 1890, fill: 'var(--color-direct)' },
    { source: 'Referral', visitors: 1245, fill: 'var(--color-referral)' },
    { source: 'Other', visitors: 879, fill: 'var(--color-other)' },
  ];

  return NextResponse.json(trafficData);
}
