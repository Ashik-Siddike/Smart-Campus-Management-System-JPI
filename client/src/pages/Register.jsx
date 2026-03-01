import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, User, Hash, Building2, Clock, Lock, ArrowRight, CheckCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import api from '../services/api';
import { toast } from 'sonner';

const DEPARTMENTS = [
    { value: 'Computer', label: 'Computer Science & Technology (CST)' },
    { value: 'Electrical', label: 'Electrical Technology (ET)' },
    { value: 'Civil', label: 'Civil Technology (CT)' },
    { value: 'Mechanical', label: 'Mechanical Technology (MT)' },
    { value: 'Electronics', label: 'Electronics Technology (EnT)' },
    { value: 'Power', label: 'Power Technology (PT)' },
    { value: 'Telecommunication', label: 'Telecommunication Technology (TcT)' },
];
const SEMESTERS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

const Register = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1 = form, 2 = success
    const [loading, setLoading] = useState(false);
    const [showPwd, setShowPwd] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [form, setForm] = useState({
        name: '', roll: '', department: '', shift: '', semester: '', password: '', confirmPassword: ''
    });
    const [errors, setErrors] = useState({});

    const handle = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
        if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: '' }));
    };

    const validate = () => {
        const errs = {};
        if (!form.name.trim()) errs.name = 'Full name is required';
        if (!form.roll.trim()) errs.roll = 'Roll number is required';
        if (!form.department) errs.department = 'Please select your department';
        if (!form.shift) errs.shift = 'Please select your shift';
        if (!form.password) errs.password = 'Password is required';
        else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
        if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
        return errs;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length > 0) { setErrors(errs); return; }
        setLoading(true);
        try {
            await api.post('/auth/register', {
                name: form.name,
                roll: form.roll,
                department: form.department,
                shift: form.shift,
                semester: form.semester,
                password: form.password,
            });
            setStep(2);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const inputClass = (field) =>
        `w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow text-sm ${errors[field] ? 'border-red-400 bg-red-50' : 'border-slate-300'}`;

    if (step === 2) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
                <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full text-center">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle size={40} className="text-green-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Account Created!</h2>
                    <p className="text-slate-500 mb-2">Welcome, <span className="font-semibold text-slate-700">{form.name}</span>!</p>
                    <p className="text-slate-400 text-sm mb-8">Your student account has been successfully created. You can now log in with your roll number.</p>
                    <div className="bg-blue-50 rounded-xl p-4 mb-6 text-left space-y-1">
                        <p className="text-sm text-blue-700"><span className="font-semibold">Roll Number:</span> {form.roll}</p>
                        <p className="text-sm text-blue-700"><span className="font-semibold">Department:</span> {form.department}</p>
                        <p className="text-sm text-blue-700"><span className="font-semibold">Shift:</span> {form.shift}</p>
                    </div>
                    <button onClick={() => navigate('/login')}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
                        Go to Login <ArrowRight size={18} />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans p-4">
            <div className="bg-white rounded-2xl shadow-lg flex flex-col md:flex-row w-full max-w-4xl overflow-hidden border border-slate-100">

                {/* Left Panel */}
                <div className="md:w-2/5 bg-gradient-to-br from-blue-900 to-indigo-800 p-10 text-white flex flex-col justify-center">
                    <GraduationCap size={52} className="mb-6 opacity-90" />
                    <h1 className="text-2xl font-bold mb-3 leading-snug">Jashore Polytechnic Institute</h1>
                    <p className="text-blue-200 text-sm mb-8">Smart Campus Management System</p>
                    <div className="space-y-3 text-sm text-blue-200">
                        <div className="flex items-center gap-2"><CheckCircle size={16} className="text-green-400 flex-shrink-0" /> Track your attendance easily</div>
                        <div className="flex items-center gap-2"><CheckCircle size={16} className="text-green-400 flex-shrink-0" /> View exam results and marks</div>
                        <div className="flex items-center gap-2"><CheckCircle size={16} className="text-green-400 flex-shrink-0" /> Check fee status anytime</div>
                        <div className="flex items-center gap-2"><CheckCircle size={16} className="text-green-400 flex-shrink-0" /> Stay updated with notices</div>
                    </div>
                    <div className="mt-10 text-blue-300 text-sm">
                        Already have an account?{' '}
                        <Link to="/login" className="text-white font-semibold underline underline-offset-2">Sign In</Link>
                    </div>
                </div>

                {/* Right Panel — Form */}
                <div className="md:w-3/5 p-8 md:p-10 overflow-y-auto">
                    <h2 className="text-2xl font-bold text-slate-800 mb-1">Create Student Account</h2>
                    <p className="text-slate-400 text-sm mb-6">Fill in your details to register</p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Name */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
                            <div className="relative">
                                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input name="name" value={form.name} onChange={handle} placeholder="As per certificate"
                                    className={inputClass('name')} />
                            </div>
                            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                        </div>

                        {/* Roll */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Board Roll Number *</label>
                            <div className="relative">
                                <Hash size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input name="roll" value={form.roll} onChange={handle} placeholder="e.g. 654321"
                                    className={inputClass('roll')} />
                            </div>
                            {errors.roll && <p className="text-red-500 text-xs mt-1">{errors.roll}</p>}
                        </div>

                        {/* Department */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Department *</label>
                            <div className="relative">
                                <Building2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <select name="department" value={form.department} onChange={handle}
                                    className={`${inputClass('department')} bg-white`}>
                                    <option value="">Select your department</option>
                                    {DEPARTMENTS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                                </select>
                            </div>
                            {errors.department && <p className="text-red-500 text-xs mt-1">{errors.department}</p>}
                        </div>

                        {/* Shift + Semester */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Shift *</label>
                                <div className="relative">
                                    <Clock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <select name="shift" value={form.shift} onChange={handle}
                                        className={`${inputClass('shift')} bg-white`}>
                                        <option value="">Select shift</option>
                                        <option value="1st Shift">1st Shift</option>
                                        <option value="2nd Shift">2nd Shift</option>
                                    </select>
                                </div>
                                {errors.shift && <p className="text-red-500 text-xs mt-1">{errors.shift}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Semester</label>
                                <div className="relative">
                                    <select name="semester" value={form.semester} onChange={handle}
                                        className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-sm">
                                        <option value="">Optional</option>
                                        {SEMESTERS.map(s => <option key={s} value={s}>{s} Semester</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Password *</label>
                            <div className="relative">
                                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input name="password" type={showPwd ? 'text' : 'password'} value={form.password} onChange={handle}
                                    placeholder="Min. 6 characters" className={inputClass('password')} />
                                <button type="button" onClick={() => setShowPwd(!showPwd)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Confirm Password *</label>
                            <div className="relative">
                                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input name="confirmPassword" type={showConfirm ? 'text' : 'password'} value={form.confirmPassword} onChange={handle}
                                    placeholder="Re-enter password" className={inputClass('confirmPassword')} />
                                <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
                        </div>

                        <button type="submit" disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl mt-2 transition-colors flex items-center justify-center gap-2 shadow-md">
                            {loading ? <><Loader2 size={18} className="animate-spin" /> Creating Account...</> : <>Create Account <ArrowRight size={18} /></>}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Register;
