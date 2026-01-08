
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const BottomNav: React.FC = () => {
  const location = useLocation();
  
  // Extraer courseId de la URL si existe (ej: /course/123, /attendance/123, etc)
  const courseIdMatch = location.pathname.match(/\/(?:course|attendance|import|activity|settings)\/([^/]+)/);
  const currentCourseId = courseIdMatch ? courseIdMatch[1] : null;

  const navItems = [
    { 
      path: '/', 
      icon: 'school', 
      label: 'Cursos' 
    },
    { 
      path: currentCourseId ? `/import/${currentCourseId}` : '/', 
      icon: 'person_add', 
      label: 'Importar',
      disabled: !currentCourseId
    },
    { 
      path: currentCourseId ? `/attendance/${currentCourseId}` : '/', 
      icon: 'checklist', 
      label: 'Lista',
      disabled: !currentCourseId
    },
    { 
      path: currentCourseId ? `/settings/${currentCourseId}` : '/settings', 
      icon: 'settings', 
      label: 'Ajustes' 
    },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 pb-safe shadow-[0_-1px_10px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || (currentCourseId && item.path.includes(currentCourseId) && location.pathname.includes(item.label.toLowerCase().substring(0, 3)));
          
          return (
            <Link
              key={item.label}
              to={item.path}
              className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-all ${
                item.disabled && location.pathname === '/' ? 'opacity-20 grayscale pointer-events-none' : ''
              } ${
                isActive ? 'text-primary' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              <span className={`material-symbols-outlined text-[26px] ${isActive ? 'fill-1' : ''}`}>
                {item.icon}
              </span>
              <span className="text-[9px] font-black uppercase tracking-wider">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNav;
