import React, { useContext } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Home, Users, Calendar, FileText, DollarSign, Bell } from 'lucide-react';

const DashboardLayout = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    const navItems = [
        { label: 'Dashboard', path: `/${user.role}-dashboard`, icon: <Home size={20} /> },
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
        <div className="flex h-screen bg-slate-50 text-slate-800 font-sans">
            {/* Sidebar */}
            <aside className="w-64 bg-blue-900 text-white flex flex-col transition-all duration-300">
                <div className="p-6 text-2xl font-bold border-b border-blue-800 tracking-wider">
                    JPI SCMS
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
                <div className="p-4 border-t border-blue-800">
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
                <header className="bg-white shadow-sm h-16 flex items-center px-8 border-b border-slate-200">
                    <h1 className="text-xl font-semibold text-slate-800">Dashboard</h1>
                </header>
                <div className="flex-1 overflow-auto p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
