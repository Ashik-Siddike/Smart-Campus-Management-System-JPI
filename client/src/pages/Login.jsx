import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { GraduationCap } from 'lucide-react';
import { toast } from 'sonner';

const Login = () => {
    const [name, setName] = useState('');
    const [roll, setRoll] = useState('');
    const [department, setDepartment] = useState('');
    const [shift, setShift] = useState('');
    const [role, setRole] = useState('student');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            const credentials = { name, role, password };
            if (role === 'student') {
                credentials.roll = roll;
                credentials.department = department;
                credentials.shift = shift;
                formData.roll = roll;
                formData.department = department;
                formData.shift = shift;
            } else if (role === 'teacher' || role === 'admin') {
                if (department) formData.department = department;
            }

            // Determine endpoint based on role
            const isTeacherOrAdmin = role === 'teacher' || role === 'admin';
            const endpoint = isTeacherOrAdmin ? '/auth/login-staff' : '/auth/login';

            // Call the login function from AuthContext with formData and endpoint
            await login(formData, endpoint); // Assuming AuthContext's login can handle this
            toast.success('Successfully logged in!');
            navigate(`/${formData.role}-dashboard`); // Navigate based on the role in formData
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed! Please check your credentials.');
            setError(err.response?.data?.message || 'Login failed'); // Keep setError for display if needed
        } finally {
            setLoading(false); // Set loading to false after attempt
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans p-4">
            <div className="bg-white rounded-xl shadow-lg flex flex-col md:flex-row w-full max-w-4xl overflow-hidden border border-slate-100">

                {/* Visual Section */}
                <div className="md:w-1/2 flex flex-col justify-center items-center bg-blue-900 p-12 text-white text-center">
                    <GraduationCap size={64} className="mb-6 opacity-90" />
                    <h1 className="text-3xl font-bold mb-4 tracking-wide">Jashore Polytechnic Institute</h1>
                    <p className="text-blue-200">Smart Campus Management System</p>
                    <div className="mt-12 text-sm text-blue-300">
                        Secure Authentication Portal
                    </div>
                </div>

                {/* Form Section */}
                <div className="md:w-1/2 p-8 md:p-12">
                    <h2 className="text-2xl font-bold text-slate-800 mb-6">Welcome Back</h2>

                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-6 border border-red-100">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-slate-700 transition-shadow"
                            >
                                <option value="admin">Admin</option>
                                <option value="teacher">Teacher</option>
                                <option value="student">Student</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow"
                                placeholder="Full Name"
                            />
                        </div>

                        {role === 'student' && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Roll Number</label>
                                    <input
                                        type="text"
                                        required
                                        value={roll}
                                        onChange={(e) => setRoll(e.target.value)}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow"
                                        placeholder="Board Roll"
                                    />
                                </div>
                                <div className="flex gap-4">
                                    <div className="w-1/2">
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                                        <select
                                            required
                                            value={department}
                                            onChange={(e) => setDepartment(e.target.value)}
                                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-slate-700 transition-shadow"
                                        >
                                            <option value="">Select Dept</option>
                                            <option value="Computer">Computer</option>
                                            <option value="Electrical">Electrical</option>
                                            <option value="Civil">Civil</option>
                                            <option value="Mechanical">Mechanical</option>
                                        </select>
                                    </div>
                                    <div className="w-1/2">
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Shift</label>
                                        <select
                                            required
                                            value={shift}
                                            onChange={(e) => setShift(e.target.value)}
                                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-slate-700 transition-shadow"
                                        >
                                            <option value="">Select Shift</option>
                                            <option value="1st Shift">1st Shift</option>
                                            <option value="2nd Shift">2nd Shift</option>
                                        </select>
                                    </div>
                                </div>
                            </>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow"
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg mt-6 transition-colors shadow-md hover:shadow-lg"
                        >
                            Sign In
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;
