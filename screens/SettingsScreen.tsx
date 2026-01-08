
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { Course, GradingCategory } from '../types';

const SettingsScreen: React.FC = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [categories, setCategories] = useState<GradingCategory[]>([]);
  const [minGrade, setMinGrade] = useState(60);
  const [minAttendance, setMinAttendance] = useState(80);
  
  const [courseName, setCourseName] = useState("");
  const [courseGroup, setCourseGroup] = useState("");
  const [courseShift, setCourseShift] = useState<Course['shift']>('Matutino');

  useEffect(() => {
    const saved = localStorage.getItem('aula_master_courses');
    if (saved) {
      const courses: Course[] = JSON.parse(saved);
      const found = courses.find(c => c.id === courseId);
      if (found) {
        setCourse(found);
        setCategories(found.rubric || []);
        setMinGrade(found.minPassingGrade || 60);
        setMinAttendance(found.minAttendanceRequired || 80);
        setCourseName(found.name || "");
        setCourseGroup(found.group || "");
        setCourseShift(found.shift || 'Matutino');
      }
    }
  }, [courseId]);

  const totalPercentage = categories.reduce((sum, cat) => sum + cat.percentage, 0);
  const isValid = totalPercentage === 100 && courseName.trim() !== "";

  const updateCategory = (id: string, updates: Partial<GradingCategory>) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const removeCategory = (id: string) => {
    if (categories.length <= 1) return;
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  const addCategory = () => {
    setCategories([...categories, {
      id: Date.now().toString(),
      name: '',
      description: '',
      percentage: 0,
      icon: 'list',
      color: '#135bec'
    }]);
  };

  const handleSave = () => {
    if (!course || !isValid) return;
    const saved = localStorage.getItem('aula_master_courses');
    if (saved) {
      const courses: Course[] = JSON.parse(saved);
      const updated = courses.map(c => c.id === courseId ? { 
        ...c, 
        name: courseName,
        group: courseGroup,
        shift: courseShift,
        rubric: categories,
        minPassingGrade: minGrade,
        minAttendanceRequired: minAttendance
      } : c);
      localStorage.setItem('aula_master_courses', JSON.stringify(updated));
      navigate(`/course/${courseId}`);
    }
  };

  if (!course) return null;

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-background-light dark:bg-background-dark">
      <header className="sticky top-0 z-50 flex items-center justify-between bg-surface-light dark:bg-surface-dark p-4 border-b border-gray-100 dark:border-gray-800 shadow-sm">
        <button onClick={() => navigate(-1)} className="size-10 flex items-center justify-center rounded-full">
          <span className="material-symbols-outlined text-gray-400">arrow_back</span>
        </button>
        <h2 className="text-[10px] font-black uppercase tracking-widest text-primary">Ajustes</h2>
        <button 
          onClick={handleSave}
          className={`px-5 py-2 rounded-full font-black text-[10px] uppercase transition-all ${isValid ? 'bg-primary text-white shadow-lg' : 'bg-gray-100 text-gray-300'}`}
          disabled={!isValid}
        >
          Guardar
        </button>
      </header>

      <main className="p-4 flex flex-col gap-6">
        <section className="bg-white dark:bg-surface-dark p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 grid grid-cols-1 gap-4">
           <div>
              <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 block">Nombre de Materia</label>
              <input type="text" value={courseName} onChange={(e) => setCourseName(e.target.value)} className="w-full h-11 bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 font-bold text-sm" />
           </div>
           <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 block">Grupo</label>
                <input type="text" value={courseGroup} onChange={(e) => setCourseGroup(e.target.value)} className="w-full h-11 bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 font-bold text-sm uppercase" />
              </div>
              <div>
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 block">Turno</label>
                <select value={courseShift} onChange={(e) => setCourseShift(e.target.value as any)} className="w-full h-11 bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 font-bold text-xs">
                  <option value="Matutino">Matutino</option>
                  <option value="Vespertino">Vespertino</option>
                </select>
              </div>
           </div>
        </section>

        <section className="grid grid-cols-2 gap-4">
           <div className="bg-primary text-white p-5 rounded-3xl shadow-lg shadow-primary/20">
              <label className="text-[8px] font-black uppercase opacity-60 block mb-1">Nota Pase</label>
              <input type="number" value={minGrade} onChange={(e) => setMinGrade(parseInt(e.target.value) || 0)} className="bg-transparent border-none p-0 text-3xl font-black w-full focus:ring-0" />
           </div>
           <div className="bg-white dark:bg-surface-dark p-5 rounded-3xl border border-gray-100 dark:border-gray-800">
              <label className="text-[8px] font-black text-gray-400 uppercase block mb-1">Asistencia %</label>
              <input type="number" value={minAttendance} onChange={(e) => setMinAttendance(parseInt(e.target.value) || 0)} className="bg-transparent border-none p-0 text-3xl font-black w-full text-primary focus:ring-0" />
           </div>
        </section>

        <section className="flex flex-col gap-3">
           <div className="flex items-center justify-between px-2">
              <h3 className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Rúbrica ({totalPercentage}%)</h3>
              {totalPercentage !== 100 && <span className="text-[8px] font-black text-red-400 uppercase">Ajustar a 100%</span>}
           </div>

           <div className="flex flex-col gap-2">
              {categories.map(cat => (
                <div key={cat.id} className="bg-white dark:bg-surface-dark p-3 px-4 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center gap-3">
                   <input 
                     value={cat.name} 
                     onChange={(e) => updateCategory(cat.id, { name: e.target.value })}
                     className="flex-1 bg-transparent border-none p-0 font-black text-xs uppercase placeholder:text-gray-200 focus:ring-0" 
                     placeholder="NOMBRE RUBRO"
                   />
                   <div className="flex items-center gap-1">
                      <input 
                        type="number" 
                        value={cat.percentage} 
                        onChange={(e) => updateCategory(cat.id, { percentage: parseInt(e.target.value) || 0 })}
                        className="w-12 h-8 bg-gray-50 dark:bg-gray-800 border-none rounded-lg text-center font-black text-xs text-primary p-0"
                      />
                      <span className="text-[10px] font-black text-gray-300">%</span>
                   </div>
                   <button onClick={() => removeCategory(cat.id)} className="text-gray-200 hover:text-red-500">
                      <span className="material-symbols-outlined text-sm">remove_circle</span>
                   </button>
                </div>
              ))}
              <button onClick={addCategory} className="w-full py-3 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-2xl text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] hover:text-primary transition-all">
                + Añadir Criterio
              </button>
           </div>
        </section>
      </main>
      <BottomNav />
    </div>
  );
};

export default SettingsScreen;
