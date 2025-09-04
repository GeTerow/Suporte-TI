import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import SplashScreen from './components/SplashScreen'; // Mantemos o SplashScreen

// Componente que decide se mostra o App ou o Login
const AppRoutes: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const [showSplash, setShowSplash] = React.useState(true);

  React.useEffect(() => {
      const timer = setTimeout(() => setShowSplash(false), 2800);
      return () => clearTimeout(timer);
  }, []);

  if (showSplash && !isAuthenticated) {
      return <SplashScreen />;
  }

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" />} />
      <Route path="/*" element={isAuthenticated ? <DashboardPage /> : <Navigate to="/login" />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;