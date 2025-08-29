import { NextRequest, NextResponse } from 'next/server';
import { Reservation } from '@/types';
import { KVStorage } from '@/lib/kv-storage';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, classId } = body;

    if (!firstName || !lastName || !email || !classId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Try KV storage first
    try {
      const fitnessClass = await KVStorage.getClassById(classId);
      
      if (!fitnessClass) {
        return NextResponse.json(
          { error: 'Class not found' },
          { status: 404 }
        );
      }

      if (fitnessClass.currentReservations >= fitnessClass.capacity) {
        return NextResponse.json(
          { error: 'Class is full' },
          { status: 400 }
        );
      }

      const newReservation: Reservation = {
        id: `RES-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        classId,
        firstName,
        lastName,
        email,
        createdAt: new Date().toISOString(),
      };

      await KVStorage.addReservation(newReservation);

      return NextResponse.json({
        message: 'Reservation created successfully',
        reservationId: newReservation.id,
      });
    } catch (kvError) {
      console.error('KV error, falling back to in-memory:', kvError);
      
      // Fallback to in-memory storage
      const { storage } = await import('@/lib/storage');
      const fitnessClass = storage.getClassById(classId);
      
      if (!fitnessClass) {
        return NextResponse.json(
          { error: 'Class not found' },
          { status: 404 }
        );
      }

      if (fitnessClass.currentReservations >= fitnessClass.capacity) {
        return NextResponse.json(
          { error: 'Class is full' },
          { status: 400 }
        );
      }

      const newReservation: Reservation = {
        id: `RES-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        classId,
        firstName,
        lastName,
        email,
        createdAt: new Date().toISOString(),
      };

      storage.addReservation(newReservation);

      return NextResponse.json({
        message: 'Reservation created successfully',
        reservationId: newReservation.id,
      });
    }
  } catch (error) {
    console.error('Error creating reservation:', error);
    return NextResponse.json(
      { error: 'Failed to create reservation' },
      { status: 500 }
    );
  }
}