import { NextRequest, NextResponse } from 'next/server';
import { KVStorage } from '@/lib/kv-storage';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const reservationId = params.id;
    
    // Try KV storage first
    try {
      const reservation = await KVStorage.getReservationById(reservationId);

      if (!reservation) {
        return NextResponse.json(
          { error: 'Reservation not found' },
          { status: 404 }
        );
      }

      const classInfo = await KVStorage.getClassById(reservation.classId);

      return NextResponse.json({
        ...reservation,
        classInfo,
      });
    } catch (kvError) {
      console.error('KV error, falling back to in-memory:', kvError);
      
      // Fallback to in-memory storage
      const { storage } = await import('@/lib/storage');
      const reservation = storage.getReservationById(reservationId);

      if (!reservation) {
        return NextResponse.json(
          { error: 'Reservation not found' },
          { status: 404 }
        );
      }

      const classInfo = storage.getClassById(reservation.classId);

      return NextResponse.json({
        ...reservation,
        classInfo,
      });
    }
  } catch (error) {
    console.error('Error fetching reservation:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reservation' },
      { status: 500 }
    );
  }
}