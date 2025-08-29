import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { Reservation } from '@/types';
import { FitnessClass } from '@/types';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const reservationId = params.id;

    const reservationsPath = path.join(process.cwd(), 'data', 'reservations.json');
    const classesPath = path.join(process.cwd(), 'data', 'classes.json');

    const reservationsContent = await fs.readFile(reservationsPath, 'utf-8');
    const reservationsData = JSON.parse(reservationsContent);

    const reservation = reservationsData.reservations.find(
      (r: Reservation) => r.id === reservationId
    );

    if (!reservation) {
      return NextResponse.json(
        { error: 'Reservation not found' },
        { status: 404 }
      );
    }

    const classesContent = await fs.readFile(classesPath, 'utf-8');
    const classesData = JSON.parse(classesContent);
    
    const classInfo = classesData.classes.find(
      (c: FitnessClass) => c.id === reservation.classId
    );

    return NextResponse.json({
      ...reservation,
      classInfo,
    });
  } catch (error) {
    console.error('Error fetching reservation:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reservation' },
      { status: 500 }
    );
  }
}