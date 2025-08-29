import { kv } from '@vercel/kv';
import { FitnessClass, Reservation } from '@/types';

// Environment-aware prefix for data isolation
// VERCEL_ENV can be: production, preview, development
// We'll use branch name for better isolation
const getBranchPrefix = () => {
  const branch = process.env.VERCEL_GIT_COMMIT_REF;
  if (branch === 'main') return 'prod';
  if (branch === 'stage') return 'stage';
  return process.env.VERCEL_ENV || 'dev';
};

const ENV_PREFIX = getBranchPrefix();

export class KVStorage {
  // Helper to add environment prefix
  private static key(key: string): string {
    return `${ENV_PREFIX}:${key}`;
  }

  // === CLASSES ===
  static async getClasses(): Promise<FitnessClass[]> {
    const defaultClasses: FitnessClass[] = [
      {
        id: "1",
        name: "Bcross 1",
        instructor: "Terezka & Marian",
        date: "2025-09-06",
        time: "14:45-15:15",
        duration: 45,
        capacity: 20,
        currentReservations: 0,
        difficulty: "Beginner",
        description: "Základní funkční trénink pro začátečníky - lehká intenzita"
      },
      {
        id: "2",
        name: "Bcross 2",
        instructor: "Terezka & Marian",
        date: "2025-09-06",
        time: "15:30-16:15",
        duration: 45,
        capacity: 20,
        currentReservations: 0,
        difficulty: "Beginner",
        description: "Pokračování základního tréninku - mírná intenzita"
      }
    ];

    try {
      // Get current reservations count for each class
      const classes = [...defaultClasses];
      
      for (const cls of classes) {
        const count = await kv.get<number>(this.key(`class:${cls.id}:count`));
        if (count !== null) {
          cls.currentReservations = count;
        }
      }
      
      return classes;
    } catch (error) {
      console.error('KV getClasses error:', error);
      return defaultClasses;
    }
  }

  static async getClassById(id: string): Promise<FitnessClass | undefined> {
    const classes = await this.getClasses();
    return classes.find(c => c.id === id);
  }

  static async updateClassCount(classId: string, increment: boolean = true): Promise<void> {
    const key = this.key(`class:${classId}:count`);
    const current = await kv.get<number>(key) || 0;
    const newCount = increment ? current + 1 : Math.max(0, current - 1);
    await kv.set(key, newCount);
  }

  // === RESERVATIONS ===
  static async addReservation(reservation: Reservation): Promise<void> {
    // Store reservation details - convert to plain object for KV
    const reservationData = {
      id: reservation.id,
      classId: reservation.classId,
      firstName: reservation.firstName,
      lastName: reservation.lastName,
      email: reservation.email,
      createdAt: reservation.createdAt
    };
    
    await kv.hset(this.key(`reservation:${reservation.id}`), reservationData);
    
    // Add to class reservations list
    await kv.lpush(this.key(`class:${reservation.classId}:reservations`), reservation.id);
    
    // Add to global reservations list for admin
    await kv.lpush(this.key('reservations:all'), reservationData);
    
    // Update class count
    await this.updateClassCount(reservation.classId, true);
  }

  static async getReservationById(id: string): Promise<Reservation | null> {
    try {
      const reservation = await kv.hgetall(this.key(`reservation:${id}`));
      if (!reservation) return null;
      
      // Convert back to Reservation type
      return {
        id: reservation.id as string,
        classId: reservation.classId as string,
        firstName: reservation.firstName as string,
        lastName: reservation.lastName as string,
        email: reservation.email as string,
        createdAt: reservation.createdAt as string
      };
    } catch (error) {
      console.error('KV getReservationById error:', error);
      return null;
    }
  }

  static async getReservationsByClass(classId: string): Promise<Reservation[]> {
    try {
      const reservationIds = await kv.lrange<string>(
        this.key(`class:${classId}:reservations`),
        0,
        -1
      );
      
      const reservations: Reservation[] = [];
      for (const id of reservationIds) {
        const reservation = await this.getReservationById(id);
        if (reservation) {
          reservations.push(reservation);
        }
      }
      
      return reservations;
    } catch (error) {
      console.error('KV getReservationsByClass error:', error);
      return [];
    }
  }

  static async getAllReservations(): Promise<Reservation[]> {
    try {
      const reservations = await kv.lrange(
        this.key('reservations:all'),
        0,
        -1
      );
      
      // Convert each item back to Reservation type
      return (reservations || []).map((item: any) => ({
        id: item.id as string,
        classId: item.classId as string,
        firstName: item.firstName as string,
        lastName: item.lastName as string,
        email: item.email as string,
        createdAt: item.createdAt as string
      }));
    } catch (error) {
      console.error('KV getAllReservations error:', error);
      return [];
    }
  }

  // === ADMIN FUNCTIONS ===
  static async resetClass(classId: string): Promise<void> {
    // Reset count
    await kv.set(this.key(`class:${classId}:count`), 0);
    
    // Clear reservations list
    await kv.del(this.key(`class:${classId}:reservations`));
  }

  static async resetAll(): Promise<void> {
    // Get all keys with environment prefix
    const pattern = `${ENV_PREFIX}:*`;
    const keys = await kv.keys(pattern);
    
    // Delete all keys
    if (keys.length > 0) {
      await kv.del(...keys);
    }
  }

  static async getStats(): Promise<{
    environment: string;
    totalReservations: number;
    classCounts: Record<string, number>;
  }> {
    const classes = await this.getClasses();
    const classCounts: Record<string, number> = {};
    let totalReservations = 0;
    
    for (const cls of classes) {
      classCounts[cls.name] = cls.currentReservations;
      totalReservations += cls.currentReservations;
    }
    
    return {
      environment: ENV_PREFIX,
      totalReservations,
      classCounts
    };
  }
}