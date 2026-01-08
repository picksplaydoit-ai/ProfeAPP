
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { Course, AttendanceStatus, Student } from '../types';

const CourseReportScreen: React.FC = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [reportType, setReportType] = useState<'grades' | 'attendance' | 'works'>('grades');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // Filtros de Asistencia
  const now = new Date();
  const [selMonth, setSelMonth] = useState(now.getMonth());
  const [selYear, setSelYear] = useState(now.getFullYear());

  useEffect(() => {
    const saved = localStorage.getItem('aula_master_courses');
    if (saved) {
      const courses: Course[] = JSON.parse(saved);
      const found = courses.find(c => c.id === courseId);
      if (found) setCourse(found);
    }
  }, [courseId]);

  if (!course) return null;

  const minPass = course.minPassingGrade || 60;
  const minAtt = course.minAttendanceRequired || 80;
  const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const years = [2024, 2025, 2026];

  const getStudentMetrics = (studentId: string) => {
    const allHistory = course.attendanceHistory || [];
    
    // Filtrado por fecha
    const filteredHistory = allHistory.filter(day => {
      const d = new Date(day.date);
      return d.getMonth() === selMonth && d.getFullYear() === selYear;
    });

    const absencesPeriod = filteredHistory.reduce((count, day) => {
      const record = day.records.find(r => r.studentId === studentId);
      return record?.status === AttendanceStatus.ABSENT ? count + 1 : count;
    }, 0);
    const presencesPeriod = filteredHistory.length - absencesPeriod;

    // Métricas Generales (Estatus)
    const absencesAll = allHistory.reduce((count, day) => {
      const record = day.records.find(r => r.studentId === studentId);
      return record?.status === AttendanceStatus.ABSENT ? count + 1 : count;
    }, 0);
    const totalAttPerc = allHistory.length > 0 ? Math.round(((allHistory.length - absencesAll) / allHistory.length) * 100) : 100;

    // Calificaciones
    let finalGrade = 0;
    const rubricPoints: Record<string, { pts: number, max: number, name: string }> = {};
    const deliveryStatus: Record<string, boolean> = {}; 

    course.rubric.forEach(category => {
      const catActivities = (course.activities || []).filter(a => a.categoryId === category.id);
      let catAvg = 0;
      if (catActivities.length > 0) {
        const sumGrades = catActivities.reduce((sum, act) => {
          let val = act.grades[studentId] || 0;
          deliveryStatus[act.id] = val > 0;
          if (act.totalWorks) val = (val / act.totalWorks) * 100;
          return sum + val;
        }, 0);
        catAvg = Math.round(sumGrades / catActivities.length);
        finalGrade += (catAvg * category.percentage) / 100;
      }
      rubricPoints[category.id] = { 
        name: category.name,
        pts: Math.round((catAvg * category.percentage) / 100), 
        max: category.percentage 
      };
    });

    const grade = Math.round(finalGrade);
    let status: 'aprobado' | 'reprobado' | 'sin-derecho' = 'aprobado';
    if (totalAttPerc < minAtt) status = 'sin-derecho';
    else if (grade < minPass) status = 'reprobado';

    return { 
      totalAttPerc, 
      finalGrade: grade, 
      status, 
      rubricPoints, 
      deliveryStatus, 
      periodStats: { presences: presencesPeriod, absences: absencesPeriod, history: filteredHistory } 
    };
  };

  const studentResults = (course.students || []).map(s => {
    const metrics = getStudentMetrics(s.id);
    return { ...s, ...metrics };
  });

  const sortedResults = [...studentResults].sort((a, b) => {
    if (sortOrder === 'asc') return a.name.localeCompare(b.name);
    return b.name.localeCompare(a.name);
  });

  // Totales de Asistencia del Mes
  const totalMonthAttendance = studentResults.reduce((sum, s) => sum + s.periodStats.presences, 0);
  const totalMonthAbsences = studentResults.reduce((sum, s) => sum + s.periodStats.absences, 0);

  const handleExport = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (reportType === 'grades') {
      csvContent += "Alumno,Estatus,Asistencia %,Nota Final," + course.rubric.map(r => r.name).join(",") + "\n";
      sortedResults.forEach(s => {
        const rubricValues = course.rubric.map(r => `${s.rubricPoints[r.id].pts}/${s.rubricPoints[r.id].max}`);
        csvContent += `${s.name},${s.status},${s.totalAttPerc}%,${s.finalGrade},${rubricValues.join(",")}\n`;
      });
    } else {
      csvContent += "Alumno,Asistencias,Faltas,Asistencia %\n";
      sortedResults.forEach(s => {
        csvContent += `${s.name},${s.periodStats.presences},${s.periodStats.absences},${s.totalAttPerc}%\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Reporte_${course.name}_${reportType}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-background-light dark:bg-background-dark">
      <header className="sticky top-0 z-50 bg-surface-light dark:bg-surface-dark border-b border-gray-100 dark:border-gray-800 p-4 flex items-center justify-between shadow-sm">
        <button onClick={() => navigate(-1)} className="size-10 flex items-center justify-center rounded-full">
          <span className="material-symbols-outlined text-gray-400">arrow_back</span>
        </button>
        <div className="text-center">
           <h1 className="text-[10px] font-black uppercase tracking-widest text-primary leading-none">Reporte Pro</h1>
           <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase">{course.name}</p>
        </div>
        <button onClick={handleExport} className="size-10 flex items-center justify-center rounded-full bg-primary/10 text-primary">
          <span className="material-symbols-outlined text-lg">download</span>
        </button>
      </header>

      <main className="p-4 flex flex-col gap-5">
        <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-2xl">
          {['grades', 'works', 'attendance'].map(tab => (
            <button 
              key={tab} 
              onClick={() => setReportType(tab as any)}
              className={`flex-1 h-9 rounded-xl text-[9px] font-black uppercase transition-all ${reportType === tab ? 'bg-white dark:bg-surface-dark text-primary shadow-sm' : 'text-gray-400'}`}
            >
              {tab === 'grades' ? 'Notas' : tab === 'works' ? 'Entregas' : 'Asist.'}
            </button>
          ))}
        </div>

        {reportType === 'attendance' ? (
          <div className="flex flex-col gap-4 animate-in fade-in duration-300">
             <div className="grid grid-cols-2 gap-2">
                <select value={selMonth} onChange={(e) => setSelMonth(parseInt(e.target.value))} className="h-10 bg-white dark:bg-gray-800 border-none rounded-xl text-[10px] font-black uppercase">
                   {months.map((m, i) => <option key={i} value={i}>{m}</option>)}
                </select>
                <select value={selYear} onChange={(e) => setSelYear(parseInt(e.target.value))} className="h-10 bg-white dark:bg-gray-800 border-none rounded-xl text-[10px] font-black uppercase">
                   {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
             </div>
             <div className="bg-white dark:bg-surface-dark p-4 rounded-3xl border border-gray-100 dark:border-gray-800 grid grid-cols-2 gap-4">
                <div className="text-center">
                   <p className="text-[8px] font-black text-green-500 uppercase tracking-widest mb-1">Asistencias Mes</p>
                   <p className="text-2xl font-black text-green-500">{totalMonthAttendance}</p>
                </div>
                <div className="text-center">
                   <p className="text-[8px] font-black text-red-400 uppercase tracking-widest mb-1">Faltas Mes</p>
                   <p className="text-2xl font-black text-red-400">{totalMonthAbsences}</p>
                </div>
             </div>
          </div>
        ) : reportType === 'grades' ? (
          <div className="bg-white dark:bg-surface-dark p-5 rounded-[32px] flex items-center gap-6 shadow-sm border border-gray-100 dark:border-gray-800">
             <div className="relative size-20">
                <svg viewBox="0 0 36 36" className="size-full -rotate-90">
                  <circle cx="18" cy="18" r="16" fill="none" className="stroke-gray-100 dark:stroke-gray-800" strokeWidth="4" />
                  <circle cx="18" cy="18" r="16" fill="none" stroke="#135bec" strokeWidth="4" strokeDasharray={`${(studentResults.filter(s => s.status === 'aprobado').length / (studentResults.length || 1)) * 100} 100`} />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-black text-xs">{studentResults.length}</div>
             </div>
             <div className="flex-1 grid grid-cols-1 gap-2">
                <div className="bg-primary/5 p-2 px-3 rounded-xl border border-primary/10 flex justify-between items-center">
                  <span className="text-[8px] font-black text-primary uppercase">Asistencia Grupal</span>
                  <span className="text-[10px] font-black text-primary">
                    {studentResults.length > 0 ? Math.round(studentResults.reduce((sum, s) => sum + s.totalAttPerc, 0) / studentResults.length) : 0}%
                  </span>
                </div>
                <div className="flex justify-between px-1">
                   <div className="text-center">
                      <p className="text-[7px] font-black text-gray-400 uppercase">Aprobados</p>
                      <p className="font-black text-sm">{studentResults.filter(s => s.status === 'aprobado').length}</p>
                   </div>
                   <div className="text-center">
                      <p className="text-[7px] font-black text-gray-400 uppercase">Sin Derecho</p>
                      <p className="font-black text-sm text-red-500">{studentResults.filter(s => s.status === 'sin-derecho').length}</p>
                   </div>
                </div>
             </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-2">
             <h3 className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Listado de Alumnos</h3>
             <button onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')} className="text-primary text-[9px] font-black">{sortOrder === 'asc' ? 'A-Z' : 'Z-A'}</button>
          </div>

          {sortedResults.map(student => (
            <div key={student.id} className="bg-white dark:bg-surface-dark p-4 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="truncate pr-2">
                   <h4 className="font-black text-xs uppercase text-gray-900 dark:text-white truncate">{student.name}</h4>
                   <p className={`text-[8px] font-black uppercase mt-0.5 ${student.status === 'aprobado' ? 'text-primary' : 'text-red-500'}`}>
                     {student.status.replace('-', ' ')} • {student.totalAttPerc}% ASIST.
                   </p>
                </div>
                <div className={`text-sm font-black ${student.finalGrade >= minPass ? 'text-primary' : 'text-red-500'}`}>
                   {student.finalGrade}<span className="text-[7px] ml-0.5 opacity-40">PTS</span>
                </div>
              </div>

              {reportType === 'grades' && (
                <div className="mt-2 pt-2 border-t border-gray-50 dark:border-gray-800 flex flex-wrap gap-x-3 gap-y-1">
                   {course.rubric.map(cat => (
                     <p key={cat.id} className="text-[8px] font-bold text-gray-400">
                       <span className="uppercase text-gray-500">{cat.name}:</span> {student.rubricPoints[cat.id]?.pts}/{student.rubricPoints[cat.id]?.max}
                     </p>
                   ))}
                </div>
              )}

              {reportType === 'attendance' && (
                <div className="mt-3 pt-3 border-t border-gray-50 dark:border-gray-800">
                   <div className="flex items-center gap-1.5 flex-wrap">
                      {student.periodStats.history.map((day, idx) => {
                        const isA = day.records.find(r => r.studentId === student.id)?.status === AttendanceStatus.PRESENT;
                        return (
                          <div key={idx} className={`size-5 rounded flex items-center justify-center text-[7px] font-black ${isA ? 'bg-green-500 text-white' : 'bg-red-400 text-white'}`}>
                             {isA ? '✔' : '✘'}
                          </div>
                        );
                      })}
                      {student.periodStats.history.length === 0 && <p className="text-[8px] font-black text-gray-300 uppercase">Sin registros en este mes</p>}
                   </div>
                </div>
              )}

              {reportType === 'works' && (
                <div className="flex gap-1 overflow-x-auto no-scrollbar pt-2">
                   {(course.activities || []).map(act => (
                     <div key={act.id} className={`size-7 rounded-lg shrink-0 flex items-center justify-center border ${student.deliveryStatus[act.id] ? 'bg-primary/5 border-primary text-primary' : 'bg-gray-50 dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-200'}`}>
                        <span className="text-[8px] font-black">{act.code}</span>
                     </div>
                   ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
      <BottomNav />
    </div>
  );
};

export default CourseReportScreen;
