export interface Student {
  admissionNo: string;
  name: string;
  department: string;
  year: string;
  password: string;
  attendance: number;
}

export interface Faculty {
  facultyId: string;
  name: string;
  department: string;
  password: string;
}

export interface Event {
  id: string;
  name: string;
  details: string;
  hostAdmissionNo: string;
  hostName: string;
  hostBranch: string;
  hostRollNo: string;
  concernedFaculty: string;
  proofAttachment?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface ParticipationRequest {
  id: string;
  eventId: string;
  studentAdmissionNo: string;
  studentName: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  entryScanned?: boolean;
  exitScanned?: boolean;
}

export interface User {
  type: 'student' | 'faculty';
  data: Student | Faculty;
}
