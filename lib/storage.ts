import { FitnessClass, Reservation } from '@/types';

// In-memory storage for Vercel deployment
// V produkcii by ste mali použiť databázu (PostgreSQL, MongoDB, atď.)

const initialClasses: FitnessClass[] = [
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

// Global storage (resets on server restart)
let classes: FitnessClass[] = [...initialClasses];
let reservations: Reservation[] = [];

export const storage = {
  getClasses: () => classes,
  
  getClassById: (id: string) => classes.find(c => c.id === id),
  
  getReservations: () => reservations,
  
  getReservationById: (id: string) => reservations.find(r => r.id === id),
  
  addReservation: (reservation: Reservation) => {
    reservations.push(reservation);
    const classItem = classes.find(c => c.id === reservation.classId);
    if (classItem) {
      classItem.currentReservations += 1;
    }
    return reservation;
  },
  
  resetData: () => {
    classes = [...initialClasses];
    reservations = [];
  }
};