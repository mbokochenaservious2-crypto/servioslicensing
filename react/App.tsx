import React, { useState, useCallback } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import LicenseManager from './components/LicenseManager';
import Reporting from './components/Reporting';
import MapView from './components/MapView';
import { Page } from './types';
import { ToastProvider } from './contexts/ToastContext';
import ToastContainer from './components/ToastContainer';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');

  const handleNavigation = useCallback((page: Page) => {
    setCurrentPage(page);
  }, []);

  const renderContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'licenses':
        return <LicenseManager />;
      case 'reports':
        return <Reporting />;
      case 'map':
        return <MapView />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <ToastProvider>
      <Layout currentPage={currentPage} onNavigate={handleNavigation}>
        {renderContent()}
      </Layout>
      <ToastContainer />
    </ToastProvider>
  );
};

export default App;