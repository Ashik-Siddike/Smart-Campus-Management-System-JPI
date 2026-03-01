import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, BookOpen, Key, Save, Shield, Phone, MapPin, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';

const Profile = () => {
    const { user, updateUser } = useContext(AuthContext);

    const [profileForm, setProfileForm] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        address: user?.address || '',
        semester: user?.semester || '',
    });
    const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [profileLoading, setProfileLoading] = useState(false);
    const [pwdLoading, setPwdLoading] = useState(false);

    // Sync in case user context loads after mount
    useEffect(() => {
        if (user) {
            setProfileForm({
                name: user.name || '',
                phone: user.phone || '',
                address: user.address || '',
                semester: user.semester || '',
            });
        }
    }, [user]);

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfileLoading(true);
        try {
            const { data } = await api.put('/auth/profile', profileForm);
            updateUser(data.user);
            toast.success('Profile updated successfully!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed');
        } finally {
            setProfileLoading(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        if (pwdForm.newPassword !== pwdForm.confirmPassword) {
            toast.error('New passwords do not match!');
            return;
        }
        if (pwdForm.newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }
        setPwdLoading(true);
        try {
            await api.put('/auth/change-password', {
                currentPassword: pwdForm.currentPassword,
                newPassword: pwdForm.newPassword,
            });
            setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            toast.success('Password changed successfully!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to change password');
        } finally {
            setPwdLoading(false);
        }
    };

    const inputClass = "w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm transition-shadow";

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-2xl uppercase shadow-md">
                        {user?.name?.charAt(0)}
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">{user?.name}</h2>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                            {user?.role}
                        </span>
                        {user?.department && <span className="ml-2 text-sm text-slate-500">{user.department} {user.shift ? `· ${user.shift}` : ''}</span>}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left: ID Card */}
                <div className="space-y-4">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                        <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wider mb-4">Account Info</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex items-center gap-3 text-slate-600">
                                <User size={16} className="text-slate-400 flex-shrink-0" />
                                <div><span className="text-slate-400 text-xs">Name</span><div className="font-medium">{user?.name}</div></div>
                            </div>
                            <div className="flex items-center gap-3 text-slate-600">
                                <Shield size={16} className="text-slate-400 flex-shrink-0" />
                                <div><span className="text-slate-400 text-xs">Role</span><div className="font-medium capitalize">{user?.role}</div></div>
                            </div>
                            {user?.roll && (
                                <div className="flex items-center gap-3 text-slate-600">
                                    <BookOpen size={16} className="text-slate-400 flex-shrink-0" />
                                    <div><span className="text-slate-400 text-xs">Roll</span><div className="font-medium">{user.roll}</div></div>
                                </div>
                            )}
                            {user?.department && (
                                <div className="flex items-center gap-3 text-slate-600">
                                    <BookOpen size={16} className="text-slate-400 flex-shrink-0" />
                                    <div><span className="text-slate-400 text-xs">Department</span><div className="font-medium">{user.department}</div></div>
                                </div>
                            )}
                            {user?.shift && (
                                <div className="flex items-center gap-3 text-slate-600">
                                    <BookOpen size={16} className="text-slate-400 flex-shrink-0" />
                                    <div><span className="text-slate-400 text-xs">Shift</span><div className="font-medium">{user.shift}</div></div>
                                </div>
                            )}
                            {user?.semester && (
                                <div className="flex items-center gap-3 text-slate-600">
                                    <BookOpen size={16} className="text-slate-400 flex-shrink-0" />
                                    <div><span className="text-slate-400 text-xs">Semester</span><div className="font-medium">{user.semester}</div></div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right: Edit Forms */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Profile Update */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                        <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <User size={18} className="text-blue-500" /> Personal Information
                        </h3>
                        <form onSubmit={handleProfileSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Display Name</label>
                                    <input className={inputClass} value={profileForm.name}
                                        onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))} placeholder="Your full name" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1"><Phone size={13} /> Phone</label>
                                    <input className={inputClass} value={profileForm.phone} type="tel"
                                        onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))} placeholder="+880 1XXX-XXXXXX" />
                                </div>
                                {user?.role === 'student' && (
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Semester</label>
                                        <select className={`${inputClass} bg-white`} value={profileForm.semester}
                                            onChange={e => setProfileForm(p => ({ ...p, semester: e.target.value }))}>
                                            <option value="">Select Semester</option>
                                            {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map(s => (
                                                <option key={s} value={s}>{s} Semester</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1"><MapPin size={13} /> Address</label>
                                    <textarea rows="2" className={`${inputClass} resize-none`} value={profileForm.address}
                                        onChange={e => setProfileForm(p => ({ ...p, address: e.target.value }))} placeholder="Your home address" />
                                </div>
                            </div>
                            <div className="flex justify-end">
                                <button type="submit" disabled={profileLoading}
                                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium py-2 px-6 rounded-lg transition-colors flex items-center gap-2 text-sm">
                                    {profileLoading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Password Change */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                        <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <Key size={18} className="text-orange-500" /> Change Password
                        </h3>
                        <form onSubmit={handlePasswordSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Current Password</label>
                                <input type="password" className={inputClass} value={pwdForm.currentPassword}
                                    onChange={e => setPwdForm(p => ({ ...p, currentPassword: e.target.value }))} placeholder="••••••••" required />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
                                    <input type="password" className={inputClass} value={pwdForm.newPassword}
                                        onChange={e => setPwdForm(p => ({ ...p, newPassword: e.target.value }))} placeholder="Min. 6 characters" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Confirm New Password</label>
                                    <input type="password" className={inputClass} value={pwdForm.confirmPassword}
                                        onChange={e => setPwdForm(p => ({ ...p, confirmPassword: e.target.value }))} placeholder="Repeat password" required />
                                </div>
                            </div>
                            <div className="flex justify-end">
                                <button type="submit" disabled={pwdLoading}
                                    className="bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-white font-medium py-2 px-6 rounded-lg transition-colors flex items-center gap-2 text-sm">
                                    {pwdLoading ? <Loader2 size={16} className="animate-spin" /> : <Shield size={16} />}
                                    Update Password
                                </button>
                            </div>
                        </form>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Profile;
