import React from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Login from './Login.jsx';
import Register from './Register.jsx';
import StudentDashboard from './StudentDashboard.jsx';
import TeacherDashboard from './TeacherDashboard.jsx';
import NotFound from './NotFound.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function NavBar() {
  const { user, logout } = useAuth();
  return (
    <nav className="flex items-center justify-between p-4 bg-gray-900 border-b border-gray-800">
      <Link to="/" className="text-lg font-semibold">College Q&A</Link>
      <div className="flex items-center gap-3">
        {user ? (
          <>
            <span className="text-sm text-gray-300">{user.name} ({user.role})</span>
            <button onClick={logout} className="px-3 py-1 bg-red-600 rounded hover:bg-red-500">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="px-3 py-1 bg-blue-600 rounded hover:bg-blue-500">Login</Link>
            <Link to="/register" className="px-3 py-1 bg-gray-700 rounded hover:bg-gray-600">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

function RequireAuth({ children, role }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <NavBar />
      <main className="max-w-6xl mx-auto p-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/student/dashboard"
            element={
              <RequireAuth role="student">
                <StudentDashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/teacher/dashboard"
            element={
              <RequireAuth role="teacher">
                <TeacherDashboard />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

function Home() {
  const { user } = useAuth();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Welcome to the College Q&A Dashboard</h1>
      {!user && (
        <p className="text-gray-300">Please login or register as student or teacher.</p>
      )}
      {user?.role === 'student' && (
        <Link to="/student/dashboard" className="inline-block px-4 py-2 bg-blue-600 rounded hover:bg-blue-500">Go to Student Dashboard</Link>
      )}
      {user?.role === 'teacher' && (
        <Link to="/teacher/dashboard" className="inline-block px-4 py-2 bg-green-600 rounded hover:bg-green-500">Go to Teacher Dashboard</Link>
      )}
    </div>
  );
}
