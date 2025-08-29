import { NextResponse } from 'next/server';
import { KVStorage } from '@/lib/kv-storage';

// Force dynamic rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const classes = await KVStorage.getClasses();
    return NextResponse.json(classes, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      }
    });
  } catch (error) {
    console.error('Error fetching classes:', error);
    // Fallback to in-memory storage if KV is not configured
    const { storage } = await import('@/lib/storage');
    return NextResponse.json(storage.getClasses(), {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      }
    });
  }
}