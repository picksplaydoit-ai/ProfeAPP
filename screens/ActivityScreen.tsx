
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { Course, Activity, Team, ScoringType } from '../types';

const ActivityScreen: React.FC = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  
  const [view, setView] = useState<'list' | 'editor'>('list');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | 'all'>('all');
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  
  // Estados del Editor
  const [activityName, setActivityName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [scoringType, setScoringType] = useState<ScoringType>('numeric');
  const [isTeamActivity, setIsTeamActivity] = useState(false);
  const [totalWorks, setTotalWorks] = useState<number>(10);
  const [grades, setGrades] = useState<Record<string, number>>({});

  useEffect(() => {
    loadCourseData();
  }, [courseId]);

  const loadCourseData = () => {
    const saved = localStorage.getItem('aula_master_courses');
    if (saved) {
      const courses: Course[] = JSON.parse(saved);
      const found = courses.find(c => c.id === courseId);
      if (found) setCourse(found);
    }
  };

  const startNewActivity = (catId?: string) => {
    setEditingActivityId(null);
    setActivityName("");
    const defaultCat = catId && catId !== 'all' ? catId : (course?.rubric[0]?.id || "");
    setCategoryId(defaultCat);
    setScoringType('numeric');
    setIsTeamActivity(false);
    setTotalWorks(10);
    setGrades({});
    setView('editor');
  };

  const editActivity = (activity: Activity) => {
    setEditingActivityId(activity.id);
    setActivityName(activity.name);
    setCategoryId(activity.categoryId);
    setScoringType(activity.scoringType || 'numeric');
    setIsTeamActivity(activity.isTeamActivity || false);
    setTotalWorks(activity.totalWorks || 10);
    setGrades(activity.grades || {});
    setView('editor');
  };

  const handleSave = () => {
    if (!course) return;
    
    const saved = localStorage.getItem('aula_master_courses');
    if (saved) {
      const courses: Course[] = JSON.parse(saved);
      const updated = courses.map(c => {
        if (c.id === courseId) {
          const activities = c.activities || [];
          
          // Lógica de Código Consecutivo (T1, T2...)
          let code = "";
          if (editingActivityId) {
            code = activities.find(a => a.id === editingActivityId)?.code || "A";
          } else {
            const cat = c.rubric.find(r => r.id === categoryId);
            const prefix = (cat?.name || "A").charAt(0).toUpperCase();
            const count = activities.filter(a => a.categoryId === categoryId).length;
            code = `${prefix}${count + 1}`;
          }

          const payload: Activity = {
            id: editingActivityId || Date.now().toString(),
            code,
            name: activityName || code,
            categoryId,
            scoringType,
            isTeamActivity,
            date: editingActivityId ? (activities.find(a => a.id === editingActivityId)?.date || new Date().toISOString()) : new Date().toISOString(),
            grades,
            totalWorks: scoringType === 'count' ? totalWorks : undefined
          };

          if (editingActivityId) {
            return { ...c, activities: activities.map(a => a.id === editingActivityId ? payload : a) };
          } else {
            return { ...c, activities: [...activities, payload] };
          }
        }
        return c;
      });
      
      localStorage.setItem('aula_master_courses', JSON.stringify(updated));
      loadCourseData();
      setView('list');
    }
  };

  const updateIndividualGrade = (studentId: string, val: number) => {
    setGrades(prev => ({ ...prev, [studentId]: val }));
  };

  const updateTeamGrade = (teamId: string, val: number) => {
    const team = (course?.teams || []).find(t => t.id === teamId);
    if (team) {
      const newGrades = { ...grades };
      team.studentIds.forEach(sid => {
        newGrades[sid] = val;
      });
      setGrades(newGrades);
    }
  };

  if (!course) return null;

  const filteredActivities = selectedCategoryId === 'all' 
    ? (course.activities || []) 
    : (course.activities || []).filter(a => a.categoryId === selectedCategoryId);

  const sortedStudents = [...(course.students || [])].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-background-light dark:bg-background-dark">
      <header className="sticky top-0 z-50 bg-surface-light dark:bg-surface-dark border-b border-gray-100 dark:border-gray-800 p-4 flex items-center justify-between shadow-sm">
        <button onClick={() => view === 'editor' ? setView('list') : navigate(-1)} className="size-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <span className="material-symbols-outlined">{view === 'editor' ? 'close' : 'arrow_back'}</span>
        </button>
        <div className="flex-1 px-4 truncate text-center">
           <h1 className="text-sm font-black uppercase tracking-widest text-primary leading-none">
             {view === 'list' ? 'Actividades' : 'Calificar'}
           </h1>
           <p className="text-[10px] font-bold text-gray-400 mt-1 truncate uppercase">{course.name}</p>
        </div>
        {view === 'editor' && (
          <button onClick={handleSave} className="bg-primary text-white text-[10px] font-black px-5 py-2 rounded-full shadow-lg active:scale-95 transition-all">
            Listo
          </button>
        )}
      </header>

      <main className="p-4 flex flex-col gap-6">
        {view === 'list' ? (
          <div className="flex flex-col gap-8">
            <section>
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 px-2">Rubros</h3>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setSelectedCategoryId('all')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${selectedCategoryId === 'all' ? 'bg-primary border-primary text-white shadow-lg' : 'bg-white dark:bg-surface-dark border-transparent text-gray-400'}`}>Todo</button>
                {course.rubric.map(cat => (
                  <button key={cat.id} onClick={() => setSelectedCategoryId(cat.id)} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${selectedCategoryId === cat.id ? 'bg-primary border-primary text-white shadow-lg' : 'bg-white dark:bg-surface-dark border-transparent text-gray-400'}`}>{cat.name}</button>
                ))}
              </div>
            </section>

            <div className="flex flex-col gap-4">
              <button onClick={() => startNewActivity(selectedCategoryId)} className="p-4 rounded-[20px] bg-primary text-white flex items-center justify-center gap-3 font-black uppercase text-xs tracking-widest shadow-xl shadow-primary/30 active:scale-[0.98] transition-all">
                <span className="material-symbols-outlined">add_circle</span> Nueva Actividad
              </button>

              <div className="flex flex-col gap-2">
                 {[...filteredActivities].reverse().map(activity => (
                   <button key={activity.id} onClick={() => editActivity(activity)} className="w-full text-left bg-white dark:bg-surface-dark p-4 rounded-[24px] border border-gray-100 dark:border-gray-800 flex items-center justify-between shadow-sm active:scale-[0.99] transition-all">
                      <div className="flex items-center gap-4">
                         <div className="size-10 rounded-xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-primary font-black text-xs shrink-0">
                            {activity.code}
                         </div>
                         <div className="truncate">
                            <p className="font-black text-gray-900 dark:text-white uppercase text-xs truncate">{activity.name}</p>
                            <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                              {course.rubric.find(r => r.id === activity.categoryId)?.name} • {activity.isTeamActivity ? 'EQUIPOS' : 'INDIVIDUAL'}
                            </p>
                         </div>
                      </div>
                      <span className="material-symbols-outlined text-gray-200">chevron_right</span>
                   </button>
                 ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Configuración */}
            <div className="bg-white dark:bg-surface-dark p-6 rounded-[32px] shadow-sm border border-gray-100 dark:border-gray-800">
               <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 block">Título</label>
                      <input value={activityName} onChange={(e) => setActivityName(e.target.value)} className="w-full h-11 rounded-xl border-none bg-gray-50 dark:bg-gray-800 px-4 font-black text-xs" placeholder="Nombre" />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 block">Rubro</label>
                      <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full h-11 rounded-xl border-none bg-gray-50 dark:bg-gray-800 px-4 font-black text-[10px] uppercase">
                        {course.rubric.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Modo</label>
                      <div className="flex p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
                        <button onClick={() => setIsTeamActivity(false)} className={`flex-1 h-8 rounded-lg text-[8px] font-black uppercase transition-all ${!isTeamActivity ? 'bg-white dark:bg-gray-700 text-primary shadow-sm' : 'text-gray-400'}`}>Individual</button>
                        <button onClick={() => setIsTeamActivity(true)} className={`flex-1 h-8 rounded-lg text-[8px] font-black uppercase transition-all ${isTeamActivity ? 'bg-white dark:bg-gray-700 text-primary shadow-sm' : 'text-gray-400'}`}>Equipos</button>
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Método</label>
                      <div className="flex p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
                        <button onClick={() => setScoringType('binary')} className={`flex-1 h-8 rounded-lg text-[8px] font-black uppercase ${scoringType === 'binary' ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}>OK</button>
                        <button onClick={() => setScoringType('numeric')} className={`flex-1 h-8 rounded-lg text-[8px] font-black uppercase ${scoringType === 'numeric' ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}>100</button>
                        <button onClick={() => setScoringType('count')} className={`flex-1 h-8 rounded-lg text-[8px] font-black uppercase ${scoringType === 'count' ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}>#</button>
                      </div>
                    </div>
                  </div>

                  {scoringType === 'count' && (
                    <div className="bg-primary/5 p-4 rounded-xl border border-primary/10">
                       <label className="text-[9px] font-black text-primary uppercase mb-2 block">Meta de trabajos</label>
                       <input type="number" value={totalWorks} onChange={(e) => setTotalWorks(parseInt(e.target.value) || 1)} className="w-full h-10 bg-white dark:bg-gray-800 border-none rounded-lg text-center text-lg font-black text-primary" />
                    </div>
                  )}
               </div>
            </div>

            {/* Listado para Calificar */}
            <div className="flex flex-col gap-2">
               <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-2">Captura de Puntajes</h3>
               
               {isTeamActivity ? (
                 (course.teams || []).map(team => {
                   const firstStudentId = team.studentIds[0];
                   const currentVal = grades[firstStudentId] || 0;
                   
                   return (
                     <div key={team.id} className="bg-white dark:bg-surface-dark p-3 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center justify-between shadow-sm">
                        <div className="flex-1 truncate pl-2">
                           <p className="font-black text-xs uppercase text-gray-900 dark:text-white truncate">{team.name}</p>
                           <p className="text-[8px] font-bold text-gray-400 uppercase">{team.studentIds.length} Alumnos</p>
                        </div>
                        <div className="ml-4">
                           {scoringType === 'binary' ? (
                             <button onClick={() => updateTeamGrade(team.id, currentVal === 100 ? 0 : 100)} className={`size-10 rounded-xl flex items-center justify-center transition-all ${currentVal === 100 ? 'bg-primary text-white' : 'bg-gray-100 text-gray-300'}`}>
                               <span className="material-symbols-outlined text-sm">done</span>
                             </button>
                           ) : (
                             <input 
                               type="number" 
                               value={currentVal || ""}
                               onChange={(e) => updateTeamGrade(team.id, parseFloat(e.target.value) || 0)}
                               className="w-16 h-10 bg-gray-50 dark:bg-gray-800 border-none rounded-xl text-center font-black text-primary text-sm"
                               placeholder="0"
                             />
                           )}
                        </div>
                     </div>
                   );
                 })
               ) : (
                 sortedStudents.map(student => {
                   const currentVal = grades[student.id] || 0;
                   return (
                     <div key={student.id} className="bg-white dark:bg-surface-dark p-3 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center justify-between shadow-sm">
                        <div className="flex-1 truncate pl-2">
                           <p className="font-black text-xs uppercase text-gray-900 dark:text-white truncate">{student.name}</p>
                        </div>
                        <div className="ml-4">
                           {scoringType === 'binary' ? (
                             <button onClick={() => updateIndividualGrade(student.id, currentVal === 100 ? 0 : 100)} className={`size-10 rounded-xl flex items-center justify-center transition-all ${currentVal === 100 ? 'bg-primary text-white' : 'bg-gray-100 text-gray-300'}`}>
                               <span className="material-symbols-outlined text-sm">done</span>
                             </button>
                           ) : (
                             <input 
                               type="number" 
                               value={currentVal || ""}
                               onChange={(e) => updateIndividualGrade(student.id, parseFloat(e.target.value) || 0)}
                               className="w-16 h-10 bg-gray-50 dark:bg-gray-800 border-none rounded-xl text-center font-black text-primary text-sm"
                               placeholder="0"
                             />
                           )}
                        </div>
                     </div>
                   );
                 })
               )}
            </div>
          </div>
        )}
      </main>
      <BottomNav />
    </div>
  );
};

export default ActivityScreen;
