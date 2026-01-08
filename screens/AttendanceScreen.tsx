
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { Course, AttendanceRecord, AttendanceStatus, AttendanceDay } from '../types';

const AttendanceScreen: React.FC = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    loadAttendanceForDate(selectedDate);
  }, [courseId, selectedDate]);

  const loadAttendanceForDate = (date: string) => {
    const saved = localStorage.getItem('aula_master_courses');
    if (saved) {
      const courses: Course[] = JSON.parse(saved);
      const found = courses.find(c => c.id === courseId);
      if (found) {
        setCourse(found);
        const existingDay = found.attendanceHistory?.find(d => d.date === date);
        if (existingDay) {
          setRecords(existingDay.records);
        } else {
          setRecords((found.students || []).map(s => ({ studentId: s.id, status: AttendanceStatus.ABSENT })));
        }
      }
    }
  };

  const toggleAttendance = (studentId: string) => {
    setRecords(prev => prev.map(r => {
      if (r.studentId === studentId) {
        return { 
          ...r, 
          status: r.status === AttendanceStatus.PRESENT ? AttendanceStatus.ABSENT : AttendanceStatus.PRESENT 
        };
      }
      return r;
    }));
  };

  const setAllPresent = () => {
    setRecords(records.map(r => ({ ...r, status: AttendanceStatus.PRESENT })));
  };

  const handleSave = () => {
    if (!course) return;
    const saved = localStorage.getItem('aula_master_courses');
    if (saved) {
      const courses: Course[] = JSON.parse(saved);
      const updated = courses.map(c => {
        if (c.id === courseId) {
          const history = [...(c.attendanceHistory || [])];
          const existingDayIndex = history.findIndex(d => d.date === selectedDate);
          const newDay: AttendanceDay = { date: selectedDate, records };
          
          if (existingDayIndex >= 0) {
            history[existingDayIndex] = newDay;
          } else {
            history.push(newDay);
          }
          return { ...c, attendanceHistory: history };
        }
        return c;
      });
      localStorage.setItem('aula_master_courses', JSON.stringify(updated));
      navigate(`/course/${courseId}`);
    }
  };

  if (!course) return null;

  const sortedStudents = [...(course.students || [])].sort((a, b) => a.name.localeCompare(b.name));
  const presentCount = records.filter(r => r.status === AttendanceStatus.PRESENT).length;

  return (
    <div className="flex flex-col h-screen bg-background-light dark:bg-background-dark overflow-hidden">
      <header className="shrink-0 z-50 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 p-4 flex items-center justify-between shadow-sm">
        <button onClick={() => navigate(-1)} className="size-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div className="text-center flex-1 px-2">
          <h1 className="text-sm font-black uppercase tracking-widest text-primary leading-none">Pase de Lista</h1>
          <p className="text-[10px] font-bold text-gray-400 mt-1 truncate uppercase">{course.name}</p>
        </div>
        <button 
          onClick={setAllPresent} 
          className="text-primary text-[10px] font-black uppercase bg-primary/10 px-4 py-2 rounded-xl active:scale-90 transition-all"
        >
          Marcar Todos
        </button>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 pb-48">
        <div className="flex flex-col gap-6">
          {/* Fecha Hero Card */}
          <div className="bg-primary text-white p-7 rounded-[32px] shadow-2xl shadow-primary/30 relative overflow-hidden">
             <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80 mb-3">Control de Fecha</p>
             <div className="relative">
               <input 
                 type="date" 
                 value={selectedDate}
                 onChange={(e) => setSelectedDate(e.target.value)}
                 className="w-full h-14 bg-white/20 border-none rounded-2xl px-5 font-black text-xl text-white appearance-none focus:ring-4 focus:ring-white/20 cursor-pointer text-center"
               />
             </div>
             <div className="mt-4 flex items-center justify-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">
                  {presentCount} / {sortedStudents.length} ASISTENTES
                </span>
             </div>
          </div>

          {/* Lista Simplificada */}
          <div className="flex flex-col gap-2">
             {sortedStudents.map((student) => {
               const record = records.find(r => r.studentId === student.id);
               const isPresent = record?.status === AttendanceStatus.PRESENT;
               
               return (
                 <button 
                   key={student.id} 
                   onClick={() => toggleAttendance(student.id)}
                   className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 active:scale-[0.98] ${
                     isPresent 
                       ? 'bg-white dark:bg-surface-dark border-primary shadow-sm' 
                       : 'bg-gray-50/50 dark:bg-gray-800/20 border-gray-100 dark:border-gray-800 opacity-60'
                   }`}
                 >
                    <div className="text-left truncate">
                      <p className={`font-black text-xs uppercase transition-colors ${isPresent ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>
                        {student.name}
                      </p>
                    </div>
                    
                    <div className={`size-8 rounded-lg flex items-center justify-center transition-all ${isPresent ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-300'}`}>
                       <span className="material-symbols-outlined text-sm">
                         {isPresent ? 'check' : 'close'}
                       </span>
                    </div>
                 </button>
               );
             })}
          </div>
        </div>
      </div>

      <div className="shrink-0 fixed bottom-0 left-0 right-0 bg-surface-light dark:bg-surface-dark p-4 pb-20 border-t border-gray-100 dark:border-gray-800 z-40 shadow-[0_-10px_40px_rgba(0,0,0,0.1)]">
        <button onClick={handleSave} className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-xl shadow-primary/40 text-lg active:scale-95 transition-all flex items-center justify-center gap-3">
          <span className="material-symbols-outlined">save_as</span>
          Guardar Asistencia
        </button>
      </div>
      <BottomNav />
    </div>
  );
};

export default AttendanceScreen;
