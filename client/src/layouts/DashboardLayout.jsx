import React, { useContext, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { LogOut, Home, Users, Calendar, FileText, DollarSign, Bell, UserCircle, Menu, X, Moon, Sun } from 'lucide-react';

const DashboardLayout = () => {
    const { user, logout } = useContext(AuthContext);
    const { isDarkMode, toggleTheme } = useContext(ThemeContext);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    const navItems = [
        { label: 'Dashboard', path: `/${user.role}-dashboard`, icon: <Home size={20} /> },
        { label: 'Profile', path: '/profile', icon: <UserCircle size={20} /> },
        { label: 'Notices', path: '/notices', icon: <Bell size={20} /> },
    ];

    if (user.role === 'admin') {
        navItems.push(
            { label: 'Users', path: '/users', icon: <Users size={20} /> },
            { label: 'Fees', path: '/fees', icon: <DollarSign size={20} /> }
        );
    }

    if (user.role === 'admin' || user.role === 'teacher') {
        navItems.push(
            { label: 'Attendance', path: '/attendance', icon: <Calendar size={20} /> },
            { label: 'Exams', path: '/exams', icon: <FileText size={20} /> }
        );
    }

    if (user.role === 'student') {
        navItems.push(
            { label: 'My Fees', path: '/fees', icon: <DollarSign size={20} /> }
        );
    }

    return (
        <div className="flex h-screen bg-slate-50 text-slate-800 font-sans overflow-hidden">

            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 z-40 md:hidden backdrop-blur-sm"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`fixed md:relative w-64 h-full bg-blue-900 text-white flex flex-col transition-transform duration-300 z-50 shadow-2xl md:shadow-none ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
                <div className="p-6 flex justify-between items-center border-b border-blue-800">
                    <span className="text-2xl font-bold tracking-wider">JPI SCMS</span>
                    <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden text-blue-200 hover:text-white">
                        <X size={24} />
                    </button>
                </div>
                <div className="p-4 bg-blue-800/50 mb-4">
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-sm text-blue-200 capitalize">{user.role}</p>
                </div>
                <nav className="flex-1 px-4 space-y-2">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                    ? 'bg-blue-600 text-white'
                                    : 'text-blue-100 hover:bg-blue-800 hover:text-white'
                                }`
                            }
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>
                <div className="p-4 border-t border-blue-800 space-y-2">
                    <button
                        onClick={toggleTheme}
                        className="flex items-center space-x-3 w-full px-4 py-3 text-blue-200 hover:bg-blue-800 hover:text-white rounded-lg transition-colors"
                    >
                        {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                        <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
                    </button>
                    <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 w-full px-4 py-3 text-red-300 hover:bg-blue-800 hover:text-red-200 rounded-lg transition-colors"
                    >
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden">
                <header className="bg-white shadow-sm h-16 flex items-center px-4 md:px-8 border-b border-slate-200">
                    <button
                        onClick={() => setIsMobileMenuOpen(true)}
                        className="mr-4 md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                    >
                        <Menu size={24} />
                    </button>
                    <h1 className="text-xl font-semibold text-slate-800 flex-1 truncate">Dashboard</h1>
                </header>
                <div className="flex-1 overflow-auto p-4 md:p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
