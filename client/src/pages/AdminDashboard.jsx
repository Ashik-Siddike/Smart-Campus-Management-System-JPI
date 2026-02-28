import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Users, GraduationCap, Building, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#ec4899', '#f43f5e', '#f97316', '#eab308'];

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);

    // Mock attendance data for chart
    const attendanceData = [
        { month: 'Jan', present: 85, absent: 15 },
        { month: 'Feb', present: 90, absent: 10 },
        { month: 'Mar', present: 78, absent: 22 },
        { month: 'Apr', present: 92, absent: 8 },
        { month: 'May', present: 88, absent: 12 },
        { month: 'Jun', present: 95, absent: 5 },
    ];

    // Mock fees collection data
    const feesData = [
        { month: 'Jan', collected: 120000, pending: 30000 },
        { month: 'Feb', collected: 150000, pending: 20000 },
        { month: 'Mar', collected: 180000, pending: 15000 },
        { month: 'Apr', collected: 160000, pending: 25000 },
        { month: 'May', collected: 200000, pending: 10000 },
        { month: 'Jun', collected: 190000, pending: 18000 },
    ];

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

    if (!stats) return <div className="flex justify-center items-center h-full text-slate-500">Loading dashboard...</div>;

    const deptChartData = stats.departmentStats?.map(d => ({ name: d.name, students: d.value })) || [];

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Admin Overview</h2>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
                    <div className="p-4 bg-emerald-100 text-emerald-600 rounded-lg">
                        <TrendingUp size={32} />
                    </div>
                    <div>
                        <p className="text-slate-500 text-sm font-medium">Avg Attendance</p>
                        <p className="text-2xl font-bold text-slate-800">88%</p>
                    </div>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Attendance Trend Chart */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Attendance Trend (Monthly %)</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={attendanceData} barGap={4}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                            <Tooltip
                                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                            />
                            <Bar dataKey="present" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Present %" />
                            <Bar dataKey="absent" fill="#f87171" radius={[4, 4, 0, 0]} name="Absent %" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Fees Collection Chart */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Fees Collection (Monthly ৳)</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={feesData} barGap={4}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(v) => `${v / 1000}K`} />
                            <Tooltip
                                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                                formatter={(value) => [`৳ ${value.toLocaleString()}`, undefined]}
                            />
                            <Bar dataKey="collected" fill="#10b981" radius={[4, 4, 0, 0]} name="Collected" />
                            <Bar dataKey="pending" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Pending" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Department Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pie Chart */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Student Distribution by Department</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={deptChartData}
                                dataKey="students"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                innerRadius={50}
                                paddingAngle={3}
                                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                            >
                                {deptChartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                            />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Department Table */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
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
                                {stats.departmentStats?.map((dept, i) => (
                                    <tr key={dept.name} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                                        <td className="py-3 px-4 font-medium text-slate-700 flex items-center">
                                            <span className="w-3 h-3 rounded-full mr-3" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                                            {dept.name}
                                        </td>
                                        <td className="py-3 px-4 text-right text-slate-600 font-semibold">{dept.value}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
