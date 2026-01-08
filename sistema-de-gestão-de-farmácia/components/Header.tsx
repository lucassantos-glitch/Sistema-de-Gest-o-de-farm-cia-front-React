
import React from 'react';
import { useAuth } from '../hooks/useAuth';

interface HeaderProps {
  setSidebarOpen: (open: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ setSidebarOpen }) => {
  const { logout } = useAuth();

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white dark:bg-gray-900 border-b-2 border-gray-200 dark:border-gray-700">
      <div className="flex items-center">
        <button onClick={() => setSidebarOpen(true)} className="text-gray-500 focus:outline-none lg:hidden">
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 6H20M4 12H20M4 18H11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="relative mx-4 lg:mx-0">
          <h1 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Sistema de Farmácia</h1>
        </div>
      </div>

      <div className="flex items-center">
        <button
          onClick={logout}
          className="flex items-center px-4 py-2 bg-danger text-white rounded-md hover:bg-red-700 transition-colors duration-200 focus:outline-none"
        >
          <LogoutIcon className="h-5 w-5 mr-2"/>
          Sair
        </button>
      </div>
    </header>
  );
};

const LogoutIcon = ({className = "w-6 h-6"}) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;

export default Header;
