import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

// FIX: Moved icon components before their usage in navLinks to fix block-scoped variable declaration errors.
// Icon Components
const HomeIcon = ({className = "w-6 h-6"}) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>;
const PillIcon = ({className = "w-6 h-6"}) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.215 20.65A8.992 8.992 0 013.35 13.785a8.992 8.992 0 016.865-6.865 8.992 8.992 0 0110.45 10.45 8.992 8.992 0 01-10.45 3.28zM14 9l-5 5" /></svg>;
const TagIcon = ({className = "w-6 h-6"}) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5a2 2 0 012 2v5a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2zm0 0v.01" /></svg>;
const UsersIcon = ({className = "w-6 h-6"}) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21a6 6 0 00-6-6v-1a6 6 0 00-6 6v1h12z" /></svg>;
const CartIcon = ({className = "w-6 h-6"}) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
const ArchiveIcon = ({className = "w-6 h-6"}) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>;
const AlertIcon = ({className = "w-6 h-6"}) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;

const navLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: <HomeIcon /> },
  { to: '/medicamentos', label: 'Medicamentos', icon: <PillIcon /> },
  { to: '/categorias', label: 'Categorias', icon: <TagIcon /> },
  { to: '/clientes', label: 'Clientes', icon: <UsersIcon /> },
  { to: '/vendas', label: 'Vendas', icon: <CartIcon /> },
  { to: '/estoque', label: 'Estoque', icon: <ArchiveIcon /> },
  { to: '/alertas', label: 'Alertas', icon: <AlertIcon /> },
];

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
    const location = useLocation();
    
    const baseLinkClass = "flex items-center px-4 py-2.5 text-gray-300 hover:bg-gray-700 hover:text-white rounded-md transition-colors duration-200";
    const activeLinkClass = "bg-primary text-white";

    return (
        <>
            {/* Mobile overlay */}
            <div className={`fixed inset-0 z-20 bg-black opacity-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`} onClick={() => setSidebarOpen(false)}></div>

            <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-gray-900 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:inset-0 transition-transform duration-200 ease-in-out`}>
                <div className="flex items-center justify-center mt-8 px-4">
                    <img src="/logo-dpsp.png" alt="Grupo DPSP" className="h-16 w-auto" />
                </div>

                <nav className="mt-10 px-2 space-y-2">
                    {navLinks.map(link => (
                         <NavLink
                            key={link.to}
                            to={link.to}
                            onClick={() => setSidebarOpen(false)}
                            className={`${baseLinkClass} ${location.pathname.startsWith(link.to) ? activeLinkClass : ''}`}
                         >
                            {React.cloneElement(link.icon, { className: 'w-6 h-6 mr-3' })}
                            <span>{link.label}</span>
                         </NavLink>
                    ))}
                </nav>
            </div>
        </>
    );
};


export default Sidebar;