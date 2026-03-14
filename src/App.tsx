import { useState, useEffect } from 'react';
import { User, Student, Faculty } from './types';
import { Login } from './components/Login';
import { StudentDashboard } from './components/StudentDashboard';
import { FacultyDashboard } from './components/FacultyDashboard';
import { storageUtils } from './utils/storage';
import { Toaster } from 'sonner@2.0.3';

export default function App() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Initialize students in Firestore (fire and forget)
    storageUtils.initializeStudents().catch(err => {
      console.error('Firestore init error:', err);
    });
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    setUser(null);
  };

  return (
    <>
      <Toaster position="top-right" richColors />
      {!user ? (
        <Login onLogin={handleLogin} />
      ) : user.type === 'student' ? (
        <StudentDashboard 
          student={user.data as Student} 
          onLogout={handleLogout} 
        />
      ) : (
        <FacultyDashboard 
          faculty={user.data as Faculty} 
          onLogout={handleLogout} 
        />
      )}
    </>
  );
}