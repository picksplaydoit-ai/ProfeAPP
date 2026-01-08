
import { Course, Student, GradingCategory } from './types';

export const INITIAL_COURSES: Course[] = [];

export const MOCK_STUDENTS: Student[] = [];

export const INITIAL_CATEGORIES: GradingCategory[] = [
  { 
    id: '1', 
    name: 'Exámenes', 
    description: 'Evaluaciones principales', 
    percentage: 100, 
    icon: 'quiz', 
    color: '#135bec' 
  }
];
