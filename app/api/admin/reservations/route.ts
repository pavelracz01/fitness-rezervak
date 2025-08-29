import { NextRequest, NextResponse } from 'next/server';
import { KVStorage } from '@/lib/kv-storage';

// Simple API key authentication
const ADMIN_API_KEY = process.env.ADMIN_API_KEY || 'fitness-admin-2024';

export async function GET(request: NextRequest) {
  try {
    // Check API key
    const apiKey = request.headers.get('x-api-key');
    if (apiKey !== ADMIN_API_KEY) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get class ID from query params (optional)
    const { searchParams } = new URL(request.url);
    const classId = searchParams.get('classId');

    let reservations;
    if (classId) {
      reservations = await KVStorage.getReservationsByClass(classId);
    } else {
      reservations = await KVStorage.getAllReservations();
    }

    const stats = await KVStorage.getStats();

    return NextResponse.json({
      environment: process.env.VERCEL_ENV || 'development',
      stats,
      reservations,
      count: reservations.length
    });
  } catch (error) {
    console.error('Error fetching admin reservations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reservations' },
      { status: 500 }
    );
  }
}

// Reset endpoint
export async function DELETE(request: NextRequest) {
  try {
    // Check API key
    const apiKey = request.headers.get('x-api-key');
    if (apiKey !== ADMIN_API_KEY) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const classId = searchParams.get('classId');

    if (classId) {
      await KVStorage.resetClass(classId);
      return NextResponse.json({
        message: `Class ${classId} reset successfully`,
        environment: process.env.VERCEL_ENV || 'development'
      });
    } else {
      await KVStorage.resetAll();
      return NextResponse.json({
        message: 'All data reset successfully',
        environment: process.env.VERCEL_ENV || 'development'
      });
    }
  } catch (error) {
    console.error('Error resetting data:', error);
    return NextResponse.json(
      { error: 'Failed to reset data' },
      { status: 500 }
    );
  }
}