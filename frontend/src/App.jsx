import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useCheckSessionQuery, useGetMeQuery } from './redux/api/authApi.js';
import { useAuth } from './hooks/useAuth.js';
import { Navbar } from './components/common/Navbar.jsx';
import { Footer } from './components/common/Footer.jsx';
import { AppRoutes } from './routes/AppRoutes.jsx';

export const App = () => {
  const location = useLocation();
  const token = localStorage.getItem('token');

  // Verify and refresh 24-hour session on app initialization if token exists
  const { isFetching } = useCheckSessionQuery(undefined, { skip: !token });

  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-indigo-500 selection:text-white">
      {!isAdminRoute && <Navbar />}

      <main className="flex-1">
        <AppRoutes />
      </main>

      {!isAdminRoute && <Footer />}
    </div>
  );
};

export default App;
