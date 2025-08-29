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
    difficulty: "Začiatočník",
    description: "Intenzívny funkčný tréning kombinujúci silu, kondíciu a rýchlosť"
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
    difficulty: "Začiatočník",
    description: "Dynamický tréning zameraný na celkové posilnenie a vytrvalosť"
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