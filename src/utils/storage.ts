import { Event, ParticipationRequest, Student } from '../types';
import { students as initialStudents } from '../data/mockData';
import { db } from '../firebase';
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  setDoc,
  query,
  where,
  getDoc,
  onSnapshot,
} from 'firebase/firestore';

const EVENTS_COL = 'events';
const PARTICIPATION_COL = 'participations';
const STUDENTS_COL = 'students';

export const storageUtils = {
  // Events
  getEvents: async (): Promise<Event[]> => {
    const snapshot = await getDocs(collection(db, EVENTS_COL));
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Event));
  },

  subscribeToEvents: (callback: (events: Event[]) => void) => {
    return onSnapshot(collection(db, EVENTS_COL), (snapshot) => {
      callback(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Event)));
    });
  },

  addEvent: async (event: Event): Promise<void> => {
    const { id, ...eventData } = event;
    await setDoc(doc(db, EVENTS_COL, id), eventData);
  },

  updateEvent: async (eventId: string, updates: Partial<Event>): Promise<void> => {
    await updateDoc(doc(db, EVENTS_COL, eventId), updates as any);
  },

  // Participation Requests
  getParticipations: async (): Promise<ParticipationRequest[]> => {
    const snapshot = await getDocs(collection(db, PARTICIPATION_COL));
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ParticipationRequest));
  },

  subscribeToParticipations: (callback: (participations: ParticipationRequest[]) => void) => {
    return onSnapshot(collection(db, PARTICIPATION_COL), (snapshot) => {
      callback(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ParticipationRequest)));
    });
  },

  addParticipation: async (participation: ParticipationRequest): Promise<void> => {
    const { id, ...data } = participation;
    await setDoc(doc(db, PARTICIPATION_COL, id), data);
  },

  updateParticipation: async (participationId: string, updates: Partial<ParticipationRequest>): Promise<void> => {
    await updateDoc(doc(db, PARTICIPATION_COL, participationId), updates as any);
  },

  // Students
  getStudents: async (): Promise<Student[]> => {
    const snapshot = await getDocs(collection(db, STUDENTS_COL));
    if (snapshot.empty) {
      return initialStudents;
    }
    return snapshot.docs.map(d => d.data() as Student);
  },

  subscribeToStudents: (callback: (students: Student[]) => void) => {
    return onSnapshot(collection(db, STUDENTS_COL), (snapshot) => {
      if (snapshot.empty) {
        callback(initialStudents);
      } else {
        callback(snapshot.docs.map(d => d.data() as Student));
      }
    });
  },

  updateStudentAttendance: async (admissionNo: string, attendanceIncrease: number): Promise<void> => {
    const studentRef = doc(db, STUDENTS_COL, admissionNo);
    const studentSnap = await getDoc(studentRef);
    if (studentSnap.exists()) {
      const data = studentSnap.data() as Student;
      await updateDoc(studentRef, { attendance: data.attendance + attendanceIncrease });
    }
  },

  initializeStudents: async (): Promise<void> => {
    try {
      const snapshot = await getDocs(collection(db, STUDENTS_COL));
      if (snapshot.empty) {
        // Seed students into Firestore in parallel
        await Promise.all(
          initialStudents.map(student =>
            setDoc(doc(db, STUDENTS_COL, student.admissionNo), student)
          )
        );
        console.log('Students seeded to Firestore');
      }
    } catch (err) {
      console.error('Failed to initialize students:', err);
    }
  },
};
