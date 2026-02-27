import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { UserPlus, Search, Shield, GraduationCap, Users as UsersIcon } from 'lucide-react';

const UsersManagement = () => {
    const { user } = useContext(AuthContext);
    const [usersList, setUsersList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterRole, setFilterRole] = useState('');
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchUsers();
    }, [filterRole]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const endpoint = filterRole ? `/users?role=${filterRole}` : '/users';
            const { data } = await api.get(endpoint);
            setUsersList(data);
        } catch (error) {
            console.error('Failed to fetch users', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = usersList.filter(u =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        (u.department && u.department.toLowerCase().includes(search.toLowerCase())) ||
        (u.roll && u.roll.includes(search))
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800 tracking-wide">Users Management</h2>
                {user.role === 'admin' && (
                    <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
                        <UserPlus size={18} />
                        <span>Add User</span>
                    </button>
                )}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                {/* Filters */}
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name, roll, or department..."
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <select
                        className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white min-w-[150px]"
                        value={filterRole}
                        onChange={(e) => setFilterRole(e.target.value)}
                    >
                        <option value="">All Roles</option>
                        <option value="admin">Admins</option>
                        <option value="teacher">Teachers</option>
                        <option value="student">Students</option>
                    </select>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-slate-200 text-slate-500">
                                <th className="py-3 px-4 font-semibold text-sm">Name</th>
                                <th className="py-3 px-4 font-semibold text-sm">Role</th>
                                <th className="py-3 px-4 font-semibold text-sm">Department</th>
                                <th className="py-3 px-4 font-semibold text-sm">Roll/Shift</th>
                                <th className="py-3 px-4 font-semibold text-sm text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-8 text-slate-500">Loading users...</td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-8 text-slate-500">No users found.</td>
                                </tr>
                            ) : (
                                filteredUsers.map((u) => (
                                    <tr key={u.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                        <td className="py-4 px-4">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs uppercase">
                                                    {u.name.substring(0, 2)}
                                                </div>
                                                <span className="font-medium text-slate-700">{u.name}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                                                ${u.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                                                    u.role === 'teacher' ? 'bg-indigo-100 text-indigo-800' :
                                                        'bg-blue-100 text-blue-800'}`}
                                            >
                                                {u.role === 'admin' && <Shield size={12} className="mr-1" />}
                                                {u.role === 'teacher' && <UsersIcon size={12} className="mr-1" />}
                                                {u.role === 'student' && <GraduationCap size={12} className="mr-1" />}
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-slate-600">{u.department || '-'}</td>
                                        <td className="py-4 px-4 text-slate-600 text-sm">
                                            {u.role === 'student' ? (
                                                <div>
                                                    <div>R: <span className="font-medium">{u.roll}</span></div>
                                                    <div className="text-xs text-slate-400">{u.shift}</div>
                                                </div>
                                            ) : '-'}
                                        </td>
                                        <td className="py-4 px-4 text-right">
                                            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium mr-3">Edit</button>
                                            <button className="text-red-500 hover:text-red-700 text-sm font-medium">Delete</button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default UsersManagement;
