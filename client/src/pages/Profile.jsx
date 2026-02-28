import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Mail, Shield, BookOpen, Key, Save, Camera } from 'lucide-react';
import { toast } from 'sonner';

const Profile = () => {
    const { user } = useContext(AuthContext);

    // For this prototype, we'll keep state local. In a real app, this would submit via API to update.
    const [phone, setPhone] = useState(user.phone || '+880 1XXX-XXXXXX');
    const [address, setAddress] = useState(user.address || 'Jashore, Bangladesh');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');

    const [loading, setLoading] = useState(false);

    const handleProfileUpdate = (e) => {
        e.preventDefault();
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            toast.success('Profile information updated successfully!');
        }, 1000);
    };

    const handlePasswordChange = (e) => {
        e.preventDefault();
        if (newPassword.length < 6) {
            toast.error('New password must be at least 6 characters long.');
            return;
        }
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            setCurrentPassword('');
            setNewPassword('');
            toast.success('Password changed successfully! Please use it on your next login.');
        }, 1000);
    };

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div className="flex items-center space-x-4">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                        <User size={28} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 tracking-wide">My Profile</h2>
                        <p className="text-slate-500 text-sm">Manage your personal information and security settings.</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column: ID Card */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden relative">
                        {/* Banner */}
                        <div className="h-24 bg-gradient-to-r from-blue-600 to-indigo-600"></div>

                        <div className="px-6 pb-6 relative text-center">
                            {/* Avatar */}
                            <div className="relative inline-block -mt-12 rounded-full p-1 bg-white">
                                <div className="w-24 h-24 rounded-full bg-slate-200 border-4 border-white shadow-sm flex items-center justify-center text-slate-400 text-3xl font-bold uppercase overflow-hidden">
                                    {user.name.charAt(0)}
                                </div>
                                <button className="absolute bottom-1 right-1 bg-white p-1.5 rounded-full shadow border border-slate-200 text-slate-600 hover:text-blue-600 transition-colors">
                                    <Camera size={14} />
                                </button>
                            </div>

                            <h3 className="text-xl font-bold text-slate-800 mt-2">{user.name}</h3>
                            <p className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mt-1 capitalize">
                                {user.role}
                            </p>

                            <div className="mt-6 space-y-3 text-left">
                                {user.role === 'student' && (
                                    <>
                                        <div className="flex items-center text-sm text-slate-600">
                                            <Shield size={16} className="mr-3 text-slate-400" />
                                            <span className="font-semibold w-24">Roll:</span> {user.roll}
                                        </div>
                                        <div className="flex items-center text-sm text-slate-600">
                                            <BookOpen size={16} className="mr-3 text-slate-400" />
                                            <span className="font-semibold w-24">Dept:</span> {user.department}
                                        </div>
                                    </>
                                )}
                                {(user.role === 'teacher' || user.role === 'admin') && user.department && (
                                    <div className="flex items-center text-sm text-slate-600">
                                        <BookOpen size={16} className="mr-3 text-slate-400" />
                                        <span className="font-semibold w-24">Dept:</span> {user.department}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Settings Forms */}
                <div className="lg:col-span-2 space-y-6">

                    {/* General Info Form */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                        <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">Contact Information</h3>
                        <form onSubmit={handleProfileUpdate} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Email Address (Optional)</label>
                                    <input
                                        type="email"
                                        placeholder="user@example.com"
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Residential Address</label>
                                    <textarea
                                        rows="2"
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                                    ></textarea>
                                </div>
                            </div>
                            <div className="flex justify-end pt-2">
                                <button disabled={loading} type="submit" className="bg-slate-100 hover:bg-blue-50 text-blue-700 font-semibold py-2 px-6 rounded-lg transition-colors flex items-center shadow-sm">
                                    <Save size={18} className="mr-2" /> Save Changes
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Security Form */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                        <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2 flex items-center">
                            <Key size={18} className="mr-2 text-slate-500" /> Security Settings
                        </h3>
                        <form onSubmit={handlePasswordChange} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Current Password</label>
                                    <input
                                        type="password"
                                        required
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        placeholder="••••••••"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
                                    <input
                                        type="password"
                                        required
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        placeholder="Min. 6 characters"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end pt-2">
                                <button disabled={loading} type="submit" className="bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 px-6 rounded-lg transition-colors flex items-center shadow-sm">
                                    <Shield size={18} className="mr-2" /> Update Password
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
