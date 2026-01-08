
export interface Course {
  id: string;
  name: string;
  group: string;
  semester: string;
  schedule: string;
  shift: 'Matutino' | 'Vespertino' | 'Laboratorio';
  image: string;
  color: string;
  students: Student[];
  rubric: GradingCategory[];
  activities: Activity[];
  attendanceHistory: AttendanceDay[];
  teams?: Team[];
  minPassingGrade: number; 
  minAttendanceRequired: number;
}

export interface Team {
  id: string;
  name: string;
  studentIds: string[];
}

export interface Student {
  id: string;
  name: string;
  image: string;
}

export type ScoringType = 'binary' | 'numeric' | 'count';

export interface Activity {
  id: string;
  code: string; // Ej: T1, E2, P3
  name: string;
  categoryId: string;
  date: string;
  scoringType: ScoringType;
  isTeamActivity: boolean;
  grades: Record<string, number>; // studentId -> grade
  totalWorks?: number; 
}

export interface AttendanceDay {
  date: string;
  records: AttendanceRecord[];
}

export interface AttendanceRecord {
  studentId: string;
  status: 'present' | 'absent' | 'excused';
}

export enum AttendanceStatus {
  PRESENT = 'present',
  ABSENT = 'absent',
  EXCUSED = 'excused'
}

export interface GradingCategory {
  id: string;
  name: string;
  description: string;
  percentage: number;
  icon: string;
  color: string;
}
