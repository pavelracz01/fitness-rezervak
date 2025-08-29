import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { Reservation, FitnessClass } from '@/types';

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

    const classesPath = path.join(process.cwd(), 'data', 'classes.json');
    const reservationsPath = path.join(process.cwd(), 'data', 'reservations.json');

    const classesContent = await fs.readFile(classesPath, 'utf-8');
    const classesData = JSON.parse(classesContent);
    
    const fitnessClass = classesData.classes.find((c: FitnessClass) => c.id === classId);
    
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

    const reservationsContent = await fs.readFile(reservationsPath, 'utf-8');
    const reservationsData = JSON.parse(reservationsContent);

    const newReservation: Reservation = {
      id: `RES-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      classId,
      firstName,
      lastName,
      email,
      createdAt: new Date().toISOString(),
    };

    reservationsData.reservations.push(newReservation);

    fitnessClass.currentReservations += 1;

    await fs.writeFile(classesPath, JSON.stringify(classesData, null, 2));
    await fs.writeFile(reservationsPath, JSON.stringify(reservationsData, null, 2));

    return NextResponse.json({
      message: 'Reservation created successfully',
      reservationId: newReservation.id,
    });
  } catch (error) {
    console.error('Error creating reservation:', error);
    return NextResponse.json(
      { error: 'Failed to create reservation' },
      { status: 500 }
    );
  }
}