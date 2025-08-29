export interface FitnessClass {
  id: string;
  name: string;
  instructor: string;
  date: string;
  time: string;
  duration: number;
  capacity: number;
  currentReservations: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'All levels';
  description: string;
}

export interface Reservation {
  id: string;
  classId: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
}

export interface ReservationForm {
  firstName: string;
  lastName: string;
  email: string;
}