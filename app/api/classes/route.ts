import { NextResponse } from 'next/server';
import { KVStorage } from '@/lib/kv-storage';

export async function GET() {
  try {
    const classes = await KVStorage.getClasses();
    return NextResponse.json(classes);
  } catch (error) {
    console.error('Error fetching classes:', error);
    // Fallback to in-memory storage if KV is not configured
    const { storage } = await import('@/lib/storage');
    return NextResponse.json(storage.getClasses());
  }
}