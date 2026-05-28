import React from 'react';
import { Page } from '../types';
import { HomeIcon, ListCollapseIcon, BarChart3Icon, MapIcon, ShieldSignalIcon } from './icons/Icons';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
  <li
    onClick={onClick}
    className={`flex items-center px-4 py-3 cursor-pointer transition-all duration-200 border-b-2 ${
      isActive
        ? 'border-blue-600 text-blue-600 font-semibold'
        : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-blue-600'
    }`}
  >
    {icon}
    <span className="ml-2 text-sm font-medium">{label}</span>
  </li>
);

const Layout: React.FC<LayoutProps> = ({ children, currentPage, onNavigate }) => {

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: <HomeIcon /> },
    { id: 'licenses', label: 'License Registry', icon: <ListCollapseIcon /> },
    { id: 'reports', label: 'Reports & Exports', icon: <BarChart3Icon /> },
    { id: 'map', label: 'Map Explorer', icon: <MapIcon /> },
  ];

  return (
    <div className="flex flex-col h-screen bg-slate-100 font-sans">
      <header className="bg-white shadow-md flex items-center justify-between p-4 z-20">
        <div className="flex items-center">
          <ShieldSignalIcon className="w-8 h-8 mr-2 text-blue-600"/>
          <h1 className="text-xl font-bold tracking-wider text-slate-800">Spectrum Sentinel</h1>
        </div>
        <div className="flex items-center space-x-4">
          <nav>
            <ul className="flex items-center space-x-2">
              {navItems.map((item) => (
                <NavItem
                  key={item.id}
                  icon={item.icon}
                  label={item.label}
                  isActive={currentPage === item.id}
                  onClick={() => onNavigate(item.id as Page)}
                />
              ))}
            </ul>
          </nav>
        </div>
      </header>
      
      <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-100 p-6">
        {children}
      </main>
    </div>
  );
};

export default Layout;