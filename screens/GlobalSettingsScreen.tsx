
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';

const GlobalSettingsScreen: React.FC = () => {
  const navigate = useNavigate();
  
  const [teacherName, setTeacherName] = useState(() => {
    return localStorage.getItem('aula_master_teacher_name') || '';
  });

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('aula_master_dark_mode');
    if (saved !== null) return saved === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    localStorage.setItem('aula_master_teacher_name', teacherName);
  }, [teacherName]);

  useEffect(() => {
    localStorage.setItem('aula_master_dark_mode', isDarkMode.toString());
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [isDarkMode]);

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-background-light dark:bg-background-dark transition-colors duration-300">
      <header className="sticky top-0 z-50 bg-surface-light/90 dark:bg-surface-dark/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 p-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="size-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="text-xl font-black">Configuración General</h1>
        </div>
      </header>

      <main className="p-6 flex flex-col gap-8">
        <section>
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 px-2">Identidad Docente</h3>
          <div className="bg-surface-light dark:bg-surface-dark rounded-[32px] overflow-hidden border border-gray-100 dark:border-gray-800 shadow-sm p-6 flex flex-col gap-4">
             <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Nombre del Profesor</label>
                <div className="relative">
                  <input 
                    type="text"
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    className="w-full h-14 bg-background-light dark:bg-background-dark border-none rounded-2xl px-5 font-bold focus:ring-2 focus:ring-primary text-lg transition-colors"
                    placeholder="Ej. Prof. Arturo Meza"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-primary/40">edit</span>
                </div>
             </div>
          </div>
        </section>

        <section>
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 px-2">Visualización</h3>
          <div className="bg-surface-light dark:bg-surface-dark rounded-[32px] overflow-hidden border border-gray-100 dark:border-gray-800 shadow-sm">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="w-full flex items-center justify-between p-6 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50"
            >
              <div className="flex items-center gap-4">
                <div className={`size-10 rounded-xl flex items-center justify-center transition-colors ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-orange-500/10 text-orange-500'}`}>
                  <span className="material-symbols-outlined">
                    {isDarkMode ? 'dark_mode' : 'light_mode'}
                  </span>
                </div>
                <div className="text-left">
                  <span className="block font-black text-sm uppercase tracking-tight">Modo Nocturno</span>
                  <span className="text-[10px] text-gray-400 font-bold uppercase">{isDarkMode ? 'Activado' : 'Desactivado'}</span>
                </div>
              </div>
              <div className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${isDarkMode ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'}`}>
                <div className={`size-4 bg-white rounded-full shadow-md transform transition-transform duration-300 ${isDarkMode ? 'translate-x-6' : 'translate-x-0'}`}></div>
              </div>
            </button>
          </div>
        </section>

        <div className="mt-auto py-10 flex flex-col items-center">
          <div className="size-16 bg-primary/5 rounded-[24px] flex items-center justify-center text-primary mb-4">
            <span className="material-symbols-outlined text-3xl">school</span>
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.6em]">AulaMaster Pro</p>
          <div className="flex items-center gap-2 mt-2">
             <span className="size-1.5 rounded-full bg-green-500 animate-pulse"></span>
             <p className="text-[9px] text-gray-400 font-black uppercase">v1.3.0 • Sistema Activo</p>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default GlobalSettingsScreen;
