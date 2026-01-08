
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { Course } from '../types';
import { INITIAL_CATEGORIES } from '../constants';

const HomeScreen: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>(() => {
    const saved = localStorage.getItem('aula_master_courses');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [teacherName, setTeacherName] = useState(() => {
    return localStorage.getItem('aula_master_teacher_name') || '';
  });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCourse, setNewCourse] = useState({ name: '', group: '', shift: 'Matutino' as Course['shift'] });

  useEffect(() => {
    localStorage.setItem('aula_master_courses', JSON.stringify(courses));
  }, [courses]);

  const handleAddCourse = () => {
    if (!newCourse.name || !newCourse.group) return;
    
    const course: Course = {
      id: Date.now().toString(),
      name: newCourse.name,
      group: newCourse.group,
      semester: 'Ciclo 2024',
      schedule: '08:00 AM',
      shift: newCourse.shift,
      image: `https://picsum.photos/seed/${Date.now()}/200/200`,
      color: '#135bec',
      students: [],
      rubric: [...INITIAL_CATEGORIES],
      activities: [],
      attendanceHistory: [],
      minPassingGrade: 60, // Valor por defecto
      minAttendanceRequired: 80 // Valor por defecto
    };

    setCourses([...courses, course]);
    setIsModalOpen(false);
    setNewCourse({ name: '', group: '', shift: 'Matutino' });
  };

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-background-light dark:bg-background-dark">
      <header className="sticky top-0 z-40 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined">person</span>
            </div>
            <div className="overflow-hidden">
              <h3 className="text-base font-bold text-gray-900 dark:text-white leading-none truncate max-w-[180px]">
                {teacherName || 'Mi Panel'}
              </h3>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Docente AulaMaster</p>
            </div>
          </div>
          <button className="size-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <span className="material-symbols-outlined text-gray-600 dark:text-gray-300">notifications</span>
          </button>
        </div>
      </header>

      <div className="px-5 pt-8 pb-2">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Mis Materias</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          {courses.length === 0 ? "No tienes grupos creados." : `Gestionando ${courses.length} materias.`}
        </p>
      </div>

      {courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 px-10 text-center py-20">
          <div className="size-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
            <span className="material-symbols-outlined text-5xl text-gray-400">add_home_work</span>
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Aula Vacía</h3>
          <p className="text-gray-500 text-sm mt-2 mb-8">Toca el botón inferior para añadir tu primer grupo y comenzar a trabajar.</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-primary/30 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined">add</span>
            Crear primer grupo
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4 px-4 mt-6">
          {courses.map((course) => (
            <Link key={course.id} to={`/course/${course.id}`} className="group">
              <div className="relative overflow-hidden rounded-3xl bg-surface-light dark:bg-surface-dark p-5 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-lg hover:border-primary/20 transition-all active:scale-[0.98]">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-2 flex-1">
                    <div className="flex gap-2">
                       <span className="inline-flex items-center rounded-md bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                        {course.shift}
                      </span>
                      <span className="inline-flex items-center text-[10px] font-bold text-gray-400">
                        {course.students.length} ALUMNOS
                      </span>
                    </div>
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                      {course.name}
                    </h4>
                    <p className="text-sm text-gray-500 font-medium uppercase tracking-widest">{course.group}</p>
                  </div>
                  <div className="size-16 rounded-2xl overflow-hidden shadow-inner bg-gray-50 dark:bg-gray-800">
                    <img src={course.image} alt="" className="w-full h-full object-cover" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
          <button 
            onClick={() => setIsModalOpen(true)}
            className="mt-4 flex items-center justify-center gap-2 w-full p-6 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-700 text-gray-400 font-bold hover:border-primary/40 hover:text-primary transition-all active:bg-primary/5"
          >
            <span className="material-symbols-outlined">add_circle</span>
            Añadir Nueva Materia
          </button>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-surface-light dark:bg-surface-dark rounded-t-[40px] p-8 animate-slide-up shadow-2xl">
            <div className="w-12 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-8"></div>
            <h3 className="text-2xl font-bold mb-6">Nueva Materia</h3>
            <div className="flex flex-col gap-5">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Nombre de la Clase</label>
                <input 
                  autoFocus
                  value={newCourse.name}
                  onChange={(e) => setNewCourse({...newCourse, name: e.target.value})}
                  className="w-full h-14 bg-background-light dark:bg-background-dark border-none rounded-2xl px-5 text-lg font-medium focus:ring-2 focus:ring-primary"
                  placeholder="Ej. Física Elemental"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Sección / Grupo</label>
                <input 
                  value={newCourse.group}
                  onChange={(e) => setNewCourse({...newCourse, group: e.target.value})}
                  className="w-full h-14 bg-background-light dark:bg-background-dark border-none rounded-2xl px-5 text-lg font-medium focus:ring-2 focus:ring-primary"
                  placeholder="Ej. 101-B"
                />
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="h-14 rounded-2xl bg-gray-100 dark:bg-gray-800 font-bold text-gray-600 dark:text-gray-300"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleAddCourse}
                  className="h-14 rounded-2xl bg-primary text-white font-bold shadow-lg shadow-primary/20"
                >
                  Crear Grupo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
      <style>{`
        @keyframes slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
        .animate-slide-up { animation: slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
      `}</style>
    </div>
  );
};

export default HomeScreen;
