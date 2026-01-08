
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { Course, Student } from '../types';

const ImportScreen: React.FC = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [text, setText] = useState("");
  
  useEffect(() => {
    const saved = localStorage.getItem('aula_master_courses');
    if (saved) {
      const courses: Course[] = JSON.parse(saved);
      const found = courses.find(c => c.id === courseId);
      if (found) setCourse(found);
    }
  }, [courseId]);

  // Limpieza de nombres: quita espacios extras y líneas vacías
  const studentNames = text.split('\n')
    .map(name => name.trim())
    .filter(name => name.length > 0);
    
  const studentCount = studentNames.length;

  const handleImport = () => {
    if (!course || studentCount === 0) return;

    const newStudents: Student[] = studentNames.map((name, index) => ({
      id: `${Date.now()}-${index}`,
      name: name,
      image: `https://picsum.photos/seed/${encodeURIComponent(name)}/100/100`
    }));

    const saved = localStorage.getItem('aula_master_courses');
    if (saved) {
      const courses: Course[] = JSON.parse(saved);
      const updatedCourses = courses.map(c => 
        c.id === courseId ? { ...c, students: [...(c.students || []), ...newStudents] } : c
      );
      localStorage.setItem('aula_master_courses', JSON.stringify(updatedCourses));
      navigate(`/course/${courseId}`);
    }
  };

  if (!course) return null;

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-background-light dark:bg-background-dark">
      <header className="sticky top-0 z-50 flex items-center bg-surface-light dark:bg-surface-dark p-4 border-b border-gray-100 dark:border-gray-800 shadow-sm">
        <button onClick={() => navigate(-1)} className="size-12 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h2 className="text-lg font-bold flex-1 text-center pr-12">Importar a {course.name}</h2>
      </header>

      <div className="p-4 flex flex-col gap-6">
        <div className="bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 p-6 rounded-[32px] flex gap-4">
          <span className="material-symbols-outlined text-primary">info</span>
          <div>
            <p className="text-sm font-bold text-gray-900 dark:text-white">Formato Libre</p>
            <p className="text-xs text-gray-500 dark:text-blue-200/70 mt-1 leading-relaxed">
              Pega los nombres tal cual los tengas. No necesitas comas ni formatos especiales. Una línea por cada alumno.
            </p>
          </div>
        </div>

        <div className="flex flex-col flex-1 gap-3">
          <div className="flex items-center justify-between px-1">
            <p className="text-sm font-black uppercase tracking-widest text-gray-400">Lista de Alumnos</p>
            <button onClick={() => setText("")} className="text-xs font-bold text-red-500 flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">delete</span> Limpiar
            </button>
          </div>
          <textarea 
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full h-80 resize-none rounded-[32px] text-sm font-medium border-none bg-surface-light dark:bg-surface-dark focus:ring-4 focus:ring-primary/20 p-6 shadow-sm transition-all placeholder:text-gray-300" 
            placeholder="Juan Perez&#10;Maria Garcia&#10;Rodrigo Lopez..."
          ></textarea>
          <div className="flex items-center justify-center gap-2 mt-4 bg-primary/5 py-3 rounded-2xl border border-primary/10">
             <span className="material-symbols-outlined text-primary text-sm">group</span>
             <p className="text-xs font-black text-primary uppercase tracking-widest">
                {studentCount} alumnos listos
             </p>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-surface-light dark:bg-surface-dark border-t border-gray-100 dark:border-gray-800 p-4 pb-20 z-30 mb-2">
        <button 
          onClick={handleImport}
          disabled={studentCount === 0}
          className={`flex w-full items-center justify-center gap-3 rounded-[24px] h-14 font-black text-lg shadow-xl transition-all ${studentCount > 0 ? 'bg-primary text-white shadow-primary/30 active:scale-95' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
        >
          <span className="material-symbols-outlined">person_add</span>
          Importar Ahora
        </button>
      </div>

      <BottomNav />
    </div>
  );
};

export default ImportScreen;
