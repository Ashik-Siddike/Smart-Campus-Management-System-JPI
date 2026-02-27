import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Users, GraduationCap, Building } from 'lucide-react';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/users/stats');
                setStats(data);
            } catch (error) {
                console.error("Failed to fetch admin stats", error);
            }
        };
        fetchStats();
    }, []);

    if (!stats) return <div className="flex justify-center items-center h-full">Loading...</div>;

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Admin Overview</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
                    <div className="p-4 bg-blue-100 text-blue-600 rounded-lg">
                        <GraduationCap size={32} />
                    </div>
                    <div>
                        <p className="text-slate-500 text-sm font-medium">Total Students</p>
                        <p className="text-2xl font-bold text-slate-800">{stats.totalStudents}</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
                    <div className="p-4 bg-indigo-100 text-indigo-600 rounded-lg">
                        <Users size={32} />
                    </div>
                    <div>
                        <p className="text-slate-500 text-sm font-medium">Total Teachers</p>
                        <p className="text-2xl font-bold text-slate-800">{stats.totalTeachers}</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
                    <div className="p-4 bg-purple-100 text-purple-600 rounded-lg">
                        <Building size={32} />
                    </div>
                    <div>
                        <p className="text-slate-500 text-sm font-medium">Departments</p>
                        <p className="text-2xl font-bold text-slate-800">{stats.departmentStats?.length || 0}</p>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mt-8">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Department-wise Students</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-slate-200 text-slate-500">
                                <th className="py-3 px-4 uppercase text-xs tracking-wider">Department</th>
                                <th className="py-3 px-4 uppercase text-xs tracking-wider text-right">Students</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.departmentStats?.map((dept) => (
                                <tr key={dept.name} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                                    <td className="py-3 px-4 font-medium text-slate-700">{dept.name}</td>
                                    <td className="py-3 px-4 text-right text-slate-600">{dept.value}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
