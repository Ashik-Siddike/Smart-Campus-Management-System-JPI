import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { GraduationCap, Hash, User, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const DEPARTMENTS = [
    { value: 'Computer', label: 'Computer (CST)' },
    { value: 'Electrical', label: 'Electrical (ET)' },
    { value: 'Civil', label: 'Civil (CT)' },
    { value: 'Mechanical', label: 'Mechanical (MT)' },
    { value: 'Electronics', label: 'Electronics (EnT)' },
    { value: 'Power', label: 'Power (PT)' },
    { value: 'Telecommunication', label: 'Telecommunication (TcT)' },
];

const Login = () => {
    const [role, setRole] = useState('student');
    const [roll, setRoll] = useState('');
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [showPwd, setShowPwd] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            const credentials = { role, password };
            if (role === 'student') {
                credentials.roll = roll;
            } else {
                credentials.name = name;
            }
            const userData = await login(credentials);
            toast.success(`Welcome back, ${userData?.name || 'User'}!`);
            navigate(`/${role}-dashboard`);
        } catch (err) {
            const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans p-4">
            <div className="bg-white rounded-2xl shadow-lg flex flex-col md:flex-row w-full max-w-4xl overflow-hidden border border-slate-100">

                {/* Left Visual Panel */}
                <div className="md:w-2/5 bg-gradient-to-br from-blue-900 to-indigo-800 p-10 text-white flex flex-col justify-center">
                    <GraduationCap size={52} className="mb-6 opacity-90" />
                    <h1 className="text-2xl font-bold mb-3 leading-snug">Jashore Polytechnic Institute</h1>
                    <p className="text-blue-200 text-sm mb-8">Smart Campus Management System</p>
                    <div className="mt-6 text-blue-300 text-sm">
                        New student?{' '}
                        <Link to="/register" className="text-white font-semibold underline underline-offset-2">Create your account</Link>
                    </div>
                </div>

                {/* Right Form Panel */}
                <div className="md:w-3/5 p-8 md:p-12 flex flex-col justify-center">
                    <h2 className="text-2xl font-bold text-slate-800 mb-1">Welcome Back</h2>
                    <p className="text-slate-400 text-sm mb-6">Sign in to access your dashboard</p>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm mb-5 flex items-center gap-2">
                            <span className="text-red-500">⚠</span> {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Role Selector */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">I am a...</label>
                            <div className="grid grid-cols-3 gap-2">
                                {['student', 'teacher', 'admin'].map(r => (
                                    <button key={r} type="button"
                                        onClick={() => { setRole(r); setError(null); }}
                                        className={`py-2 px-3 rounded-lg text-sm font-medium capitalize border transition-all ${role === r ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-white text-slate-600 border-slate-300 hover:border-blue-400'}`}>
                                        {r}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Students login with Roll, Staff with Name */}
                        {role === 'student' ? (
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Board Roll Number</label>
                                <div className="relative">
                                    <Hash size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input type="text" required value={roll} onChange={e => setRoll(e.target.value)}
                                        placeholder="Enter your roll number"
                                        className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm" />
                                </div>
                            </div>
                        ) : (
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                <div className="relative">
                                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input type="text" required value={name} onChange={e => setName(e.target.value)}
                                        placeholder="Enter your full name"
                                        className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm" />
                                </div>
                            </div>
                        )}

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                            <div className="relative">
                                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input type={showPwd ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full pl-10 pr-10 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm" />
                                <button type="button" onClick={() => setShowPwd(!showPwd)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
                                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-md mt-2">
                            {loading ? <><Loader2 size={18} className="animate-spin" /> Signing in...</> : 'Sign In'}
                        </button>
                    </form>

                    {role === 'student' && (
                        <p className="mt-4 text-center text-sm text-slate-400">
                            Don't have an account?{' '}
                            <Link to="/register" className="text-blue-600 font-semibold hover:underline">Register here</Link>
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Login;
