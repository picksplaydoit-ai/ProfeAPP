
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { Course, Student } from '../types';

const CourseDetailsScreen: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [newName, setNewName] = useState("");

  useEffect(() => {
    loadCourse();
  }, [id, navigate]);

  const loadCourse = () => {
    const saved = localStorage.getItem('aula_master_courses');
    if (saved) {
      const courses: Course[] = JSON.parse(saved);
      const found = courses.find(c => c.id === id);
      if (found) setCourse(found);
      else navigate('/', { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  };

  const handleUpdateStudent = () => {
    if (!course || !editingStudent || !newName.trim()) return;

    const saved = localStorage.getItem('aula_master_courses');
    if (saved) {
      const courses: Course[] = JSON.parse(saved);
      const updatedCourses = courses.map(c => {
        if (c.id === course.id) {
          const updatedStudents = c.students.map(s => 
            s.id === editingStudent.id ? { ...s, name: newName.trim() } : s
          );
          return { ...c, students: updatedStudents };
        }
        return c;
      });
      
      localStorage.setItem('aula_master_courses', JSON.stringify(updatedCourses));
      
      const currentUpdated = updatedCourses.find(c => c.id === course.id);
      if (currentUpdated) {
        setCourse(currentUpdated as Course);
      }
      setEditingStudent(null);
      setNewName("");
    }
  };

  if (!course) return null;

  return (
    <div className="flex flex-col h-screen bg-background-light dark:bg-background-dark overflow-hidden text-main-light dark:text-main-dark">
      <header className="shrink-0 z-40 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 p-4 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="size-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h2 className="text-sm font-black uppercase tracking-widest text-primary">Detalle</h2>
        <Link to={`/settings/${course.id}`} className="size-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <span className="material-symbols-outlined">tune</span>
        </Link>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-32">
        <div className="p-4">
          {/* Card Hero */}
          <div className="bg-white dark:bg-surface-dark rounded-[32px] p-6 shadow-sm border border-gray-100 dark:border-gray-800 relative mb-6">
            <div className="flex flex-col">
              <span className="w-fit px-3 py-1 rounded-full text-[9px] font-black uppercase bg-primary text-white mb-2">
                {course.shift}
              </span>
              <h1 className="text-2xl font-black leading-tight">{course.name}</h1>
              <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest">{course.group}</p>
            </div>
          </div>

          {/* Accesos rápidos */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <Link to={`/attendance/${course.id}`} className="flex flex-col items-center justify-center gap-2 rounded-2xl h-24 bg-primary text-white active:scale-95 transition-all shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined">checklist</span>
              <span className="text-[9px] font-black uppercase">Pase de Lista</span>
            </Link>
            <Link to={`/activity/${course.id}`} className="flex flex-col items-center justify-center gap-2 rounded-2xl h-24 bg-white dark:bg-surface-dark text-primary border border-primary/10 active:scale-95 transition-all shadow-sm">
              <span className="material-symbols-outlined">task</span>
              <span className="text-[9px] font-black uppercase">Actividades</span>
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-8">
            <Link to={`/report/${course.id}`} className="flex flex-col items-center justify-center gap-1.5 rounded-2xl h-16 bg-green-500 text-white active:scale-95 transition-all">
              <span className="material-symbols-outlined text-lg">analytics</span>
              <span className="text-[8px] font-black uppercase">Reporte</span>
            </Link>
            <Link to={`/teams/${course.id}`} className="flex flex-col items-center justify-center gap-1.5 rounded-2xl h-16 bg-purple-500 text-white active:scale-95 transition-all">
              <span className="material-symbols-outlined text-lg">groups</span>
              <span className="text-[8px] font-black uppercase">Equipos</span>
            </Link>
            <Link to={`/settings/${course.id}`} className="flex flex-col items-center justify-center gap-1.5 rounded-2xl h-16 bg-white dark:bg-surface-dark text-orange-500 border border-orange-100 active:scale-95 transition-all">
              <span className="material-symbols-outlined text-lg">settings_input_component</span>
              <span className="text-[8px] font-black uppercase">Rúbrica</span>
            </Link>
          </div>

          {/* Lista de Alumnos */}
          <div className="bg-white dark:bg-surface-dark rounded-[32px] p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <div className="flex items-center justify-between mb-4 px-1">
              <h3 className="text-sm font-black uppercase tracking-tight">Inscritos</h3>
              <Link to={`/import/${course.id}`} className="text-primary text-[10px] font-black uppercase">
                Añadir
              </Link>
            </div>

            {(!course.students || course.students.length === 0) ? (
              <div className="py-8 text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Sin alumnos</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {course.students.map((student) => (
                  <div key={student.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800/30">
                    <p className="font-bold text-xs truncate uppercase">{student.name}</p>
                    <button 
                      onClick={() => { setEditingStudent(student); setNewName(student.name); }}
                      className="size-8 flex items-center justify-center text-gray-300 hover:text-primary transition-colors"
                    >
                      <span className="material-symbols-outlined text-base">edit</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {editingStudent && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-6">
           <div className="bg-white dark:bg-surface-dark w-full max-w-sm rounded-[32px] p-8 shadow-2xl">
              <h3 className="text-xl font-black mb-6">Editar Alumno</h3>
              <div className="space-y-4">
                 <input 
                   autoFocus
                   type="text"
                   value={newName}
                   onChange={(e) => setNewName(e.target.value)}
                   className="w-full h-12 bg-gray-100 dark:bg-gray-800 border-none rounded-xl px-4 font-bold"
                 />
                 <div className="grid grid-cols-2 gap-3">
                    <button onClick={() => setEditingStudent(null)} className="h-12 rounded-xl bg-gray-100 dark:bg-gray-700 font-bold text-gray-500 text-xs uppercase">Cancelar</button>
                    <button onClick={handleUpdateStudent} className="h-12 rounded-xl bg-primary text-white font-black text-xs uppercase">Guardar</button>
                 </div>
              </div>
           </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
};

export default CourseDetailsScreen;
