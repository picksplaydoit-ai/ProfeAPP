
import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import HomeScreen from './screens/HomeScreen';
import CourseDetailsScreen from './screens/CourseDetailsScreen';
import ActivityScreen from './screens/ActivityScreen';
import ImportScreen from './screens/ImportScreen';
import AttendanceScreen from './screens/AttendanceScreen';
import SettingsScreen from './screens/SettingsScreen';
import GlobalSettingsScreen from './screens/GlobalSettingsScreen';
import CourseReportScreen from './screens/CourseReportScreen';
import TeamGenerationScreen from './screens/TeamGenerationScreen';

const App: React.FC = () => {
  return (
    <HashRouter>
      <div className="min-h-screen bg-background-light dark:bg-background-dark max-w-lg mx-auto relative overflow-x-hidden shadow-2xl">
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/course/:id" element={<CourseDetailsScreen />} />
          <Route path="/activity/:courseId" element={<ActivityScreen />} />
          <Route path="/import/:courseId" element={<ImportScreen />} />
          <Route path="/attendance/:courseId" element={<AttendanceScreen />} />
          <Route path="/report/:courseId" element={<CourseReportScreen />} />
          <Route path="/settings/:courseId" element={<SettingsScreen />} />
          <Route path="/teams/:courseId" element={<TeamGenerationScreen />} />
          <Route path="/settings" element={<GlobalSettingsScreen />} />
        </Routes>
      </div>
    </HashRouter>
  );
};

export default App;
