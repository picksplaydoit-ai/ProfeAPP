
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { Course, Team, Student } from '../types';

const TeamGenerationScreen: React.FC = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  
  // Modos: 'random' | 'manual'
  const [mode, setMode] = useState<'random' | 'manual'>('random');
  
  // Estado para modo Aleatorio
  const [studentsPerTeam, setStudentsPerTeam] = useState(2);
  
  // Estado para modo Manual
  const [manualAssignments, setManualAssignments] = useState<Record<string, number>>({});
  
  const [teams, setTeams] = useState<Team[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('aula_master_courses');
    if (saved) {
      const courses: Course[] = JSON.parse(saved);
      const found = courses.find(c => c.id === courseId);
      if (found) {
        setCourse(found);
        if (found.teams) setTeams(found.teams);
      }
    }
  }, [courseId]);

  const shuffleArray = (array: any[]) => {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
  };

  const handleGenerateRandom = () => {
    if (!course || course.students.length === 0) return;
    setIsGenerating(true);
    setTimeout(() => {
      const shuffled = shuffleArray(course.students);
      const newTeams: Team[] = [];
      let currentGroup: string[] = [];
      let teamCount = 1;

      shuffled.forEach((student, index) => {
        currentGroup.push(student.id);
        if (currentGroup.length === studentsPerTeam || index === shuffled.length - 1) {
          newTeams.push({
            id: `team-${Date.now()}-${teamCount}`,
            name: `Equipo ${teamCount}`,
            studentIds: currentGroup
          });
          currentGroup = [];
          teamCount++;
        }
      });
      setTeams(newTeams);
      setIsGenerating(false);
    }, 800);
  };

  const handleGenerateManual = () => {
    if (!course) return;
    const groups: Record<number, string[]> = {};
    
    // Agrupar IDs de estudiantes por el número de equipo asignado
    // Fix: Casting entries to [string, number] to solve 'unknown' type inference issues that cause errors with numeric comparison and object indexing.
    (Object.entries(manualAssignments) as [string, number][]).forEach(([sid, teamNum]) => {
      if (teamNum > 0) {
        if (!groups[teamNum]) groups[teamNum] = [];
        groups[teamNum].push(sid);
      }
    });

    const newTeams: Team[] = Object.keys(groups).map((teamNumStr) => {
      const teamNum = parseInt(teamNumStr);
      return {
        id: `manual-${Date.now()}-${teamNum}`,
        name: `Equipo ${teamNum}`,
        studentIds: groups[teamNum]
      };
    });

    setTeams(newTeams);
  };

  const handleSaveTeams = () => {
    if (!course) return;
    const saved = localStorage.getItem('aula_master_courses');
    if (saved) {
      const courses: Course[] = JSON.parse(saved);
      const updated = courses.map(c => c.id === courseId ? { ...c, teams } : c);
      localStorage.setItem('aula_master_courses', JSON.stringify(updated));
      navigate(`/course/${courseId}`);
    }
  };

  if (!course) return null;

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-background-light dark:bg-background-dark">
      <header className="sticky top-0 z-50 bg-surface-light dark:bg-surface-dark border-b border-gray-100 dark:border-gray-800 p-4 flex items-center justify-between shadow-sm">
        <button onClick={() => navigate(-1)} className="size-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div className="flex-1 px-4 text-center">
           <h1 className="text-sm font-black uppercase tracking-widest text-primary leading-none">Armar Equipos</h1>
           <p className="text-[10px] font-bold text-gray-400 mt-1 truncate">{course.name}</p>
        </div>
        <button 
          onClick={handleSaveTeams} 
          disabled={teams.length === 0}
          className={`text-[10px] font-black px-4 py-2 rounded-full transition-all ${teams.length > 0 ? 'bg-primary text-white shadow-lg' : 'bg-gray-100 text-gray-400'}`}
        >
          Guardar
        </button>
      </header>

      <main className="p-4 flex flex-col gap-6">
        {/* Conmutador de Modo */}
        <div className="flex p-1.5 bg-gray-100 dark:bg-gray-800 rounded-[24px]">
          <button 
            onClick={() => setMode('random')}
            className={`flex-1 flex items-center justify-center gap-2 h-12 rounded-[20px] text-xs font-black uppercase tracking-widest transition-all ${mode === 'random' ? 'bg-white dark:bg-surface-dark text-primary shadow-sm' : 'text-gray-400'}`}
          >
            <span className="material-symbols-outlined text-sm">casino</span> Aleatorio
          </button>
          <button 
            onClick={() => setMode('manual')}
            className={`flex-1 flex items-center justify-center gap-2 h-12 rounded-[20px] text-xs font-black uppercase tracking-widest transition-all ${mode === 'manual' ? 'bg-white dark:bg-surface-dark text-primary shadow-sm' : 'text-gray-400'}`}
          >
            <span className="material-symbols-outlined text-sm">edit_note</span> Manual
          </button>
        </div>

        {mode === 'random' ? (
          <div className="bg-white dark:bg-surface-dark p-8 rounded-[40px] shadow-sm border border-gray-100 dark:border-gray-800 text-center animate-in fade-in zoom-in-95 duration-200">
             <span className="material-symbols-outlined text-5xl text-primary/30 mb-4">shuffle</span>
             <h3 className="text-xl font-black mb-2">Modo Aleatorio</h3>
             <p className="text-xs text-gray-500 mb-6 px-4">Define cuántos alumnos por equipo y deja que el azar decida.</p>
             
             <div className="flex items-center justify-center gap-6 mb-8">
                <button 
                  onClick={() => setStudentsPerTeam(Math.max(2, studentsPerTeam - 1))}
                  className="size-12 rounded-2xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-primary active:scale-90 transition-all"
                >
                  <span className="material-symbols-outlined">remove</span>
                </button>
                <div className="text-center">
                   <p className="text-4xl font-black text-primary">{studentsPerTeam}</p>
                   <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Alumnos</p>
                </div>
                <button 
                  onClick={() => setStudentsPerTeam(Math.min(10, studentsPerTeam + 1))}
                  className="size-12 rounded-2xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-primary active:scale-90 transition-all"
                >
                  <span className="material-symbols-outlined">add</span>
                </button>
             </div>

             <button 
               onClick={handleGenerateRandom}
               disabled={isGenerating}
               className={`w-full h-14 rounded-2xl font-black flex items-center justify-center gap-3 transition-all ${isGenerating ? 'bg-gray-100 text-gray-400' : 'bg-primary text-white shadow-xl shadow-primary/20 active:scale-95'}`}
             >
                <span className={`material-symbols-outlined ${isGenerating ? 'animate-spin' : ''}`}>casino</span>
                {isGenerating ? 'Mezclando...' : 'Generar Equipos'}
             </button>
          </div>
        ) : (
          <div className="bg-white dark:bg-surface-dark p-6 rounded-[40px] shadow-sm border border-gray-100 dark:border-gray-800 animate-in fade-in zoom-in-95 duration-200">
             <div className="flex items-center justify-between mb-6 px-2">
                <div>
                   <h3 className="text-xl font-black">Asignación Manual</h3>
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Indica el equipo de cada alumno</p>
                </div>
                <button 
                  onClick={handleGenerateManual}
                  className="bg-purple-500 text-white text-[10px] font-black px-4 py-2 rounded-xl shadow-lg shadow-purple-500/20 active:scale-95"
                >
                   Previsualizar
                </button>
             </div>
             
             <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto no-scrollbar pr-1">
                {course.students.map(student => (
                  <div key={student.id} className="flex items-center justify-between p-3 bg-background-light dark:bg-background-dark/50 rounded-2xl border border-transparent hover:border-purple-200 transition-all">
                     <div className="flex items-center gap-3">
                        <img src={student.image} className="size-8 rounded-full shadow-sm" alt="" />
                        <span className="text-sm font-bold text-gray-700 dark:text-gray-200 truncate max-w-[150px]">{student.name}</span>
                     </div>
                     <div className="flex items-center gap-2">
                        <span className="text-[9px] font-black text-gray-400 uppercase">Equipo</span>
                        <input 
                           type="number" 
                           placeholder="#" 
                           className="w-14 h-10 rounded-xl border-none bg-white dark:bg-gray-800 text-center font-black text-purple-600 focus:ring-2 focus:ring-purple-500"
                           value={manualAssignments[student.id] || ""}
                           onChange={(e) => setManualAssignments({...manualAssignments, [student.id]: parseInt(e.target.value) || 0})}
                        />
                     </div>
                  </div>
                ))}
             </div>
          </div>
        )}

        {/* Visualización de Equipos Resultantes */}
        {teams.length > 0 && (
          <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-6 duration-500 mt-4">
             <div className="flex items-center justify-between px-2">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Equipos Formados ({teams.length})</h3>
                <button onClick={() => setTeams([])} className="text-[10px] font-black text-red-400 uppercase">Limpiar</button>
             </div>
             <div className="grid grid-cols-1 gap-4">
                {teams.map((team) => (
                  <div key={team.id} className="bg-white dark:bg-surface-dark p-5 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-4 opacity-5">
                       <span className="material-symbols-outlined text-4xl">groups</span>
                    </div>
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-50 dark:border-gray-800">
                      <p className="font-black text-primary uppercase text-xs tracking-widest">{team.name}</p>
                      <span className="text-[10px] font-bold text-gray-400">{team.studentIds.length} integrantes</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {team.studentIds.map(sid => {
                        const student = course.students.find(s => s.id === sid);
                        return (
                          <div key={sid} className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 px-3 py-1.5 rounded-xl border border-gray-100 dark:border-gray-700">
                            <img src={student?.image} className="size-5 rounded-full" alt="" />
                            <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300 truncate max-w-[90px]">{student?.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
             </div>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
};

export default TeamGenerationScreen;
