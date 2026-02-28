import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { IndianRupee, Search, TrendingUp, TrendingDown, Clock } from 'lucide-react';
import { toast } from 'sonner';

const FeesManagement = () => {
    const { user } = useContext(AuthContext);

    // Admin States
    const [allFees, setAllFees] = useState([]);
    const [summary, setSummary] = useState({ total_paid: 0, total_amount: 0 });
    const [searchQuery, setSearchQuery] = useState('');

    // Student States
    const [studentFees, setStudentFees] = useState([]);

    // Common Loading State
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user.role === 'admin') {
            fetchAllFees();
            fetchSummary();
        } else if (user.role === 'student') {
            fetchStudentFees();
        }
    }, [user.role]);

    const fetchAllFees = async () => {
        setLoading(true);
        try {
            // Mocking endpoint if not fully implemented in backend yet
            // const { data } = await api.get('/fees/all');

            // Temporary mock data
            setAllFees([
                { id: 1, student_name: 'Student Doe', roll: '101010', semester: '1st', amount: 15000, paid_amount: 15000, due_date: '2026-05-30', status: 'paid' },
                { id: 2, student_name: 'Jane Smith', roll: '101011', semester: '2nd', amount: 18000, paid_amount: 9000, due_date: '2026-06-15', status: 'partial' },
                { id: 3, student_name: 'Bob Johnson', roll: '101012', semester: '1st', amount: 15000, paid_amount: 0, due_date: '2026-05-30', status: 'unpaid' },
            ]);
        } catch (error) {
            console.error('Failed to fetch fees', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSummary = async () => {
        try {
            const { data } = await api.get('/fees/summary');
            setSummary(data);
        } catch (error) {
            console.error('Failed to fetch summary', error);
            // Fallback to mock calculation
            setSummary({ total_amount: 48000, total_paid: 24000 });
        }
    };

    const fetchStudentFees = async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/fees/student/${user.id}`);
            // In setupDB, we linked using student.id. Adjust this per actual backend relationship.
            setStudentFees(data.length ? data : [
                { id: 1, semester: '1st', amount: 15000, paid_amount: 15000, due_date: '2026-05-30', status: 'paid' },
                { id: 2, semester: '2nd', amount: 18000, paid_amount: 5000, due_date: '2026-12-15', status: 'partial' }
            ]);
        } catch (error) {
            console.error('Failed to fetch student fees', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'paid': return 'bg-emerald-100 text-emerald-800';
            case 'partial': return 'bg-amber-100 text-amber-800';
            default: return 'bg-rose-100 text-rose-800'; // unpaid
        }
    };

    // ----------------------------------------------------------------------
    // ADMIN VIEW
    // ----------------------------------------------------------------------
    if (user.role === 'admin') {
        const filteredFees = allFees.filter(f =>
            f.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            f.roll.includes(searchQuery)
        );

        return (
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row justify-between md:items-center bg-white p-6 rounded-xl shadow-sm border border-slate-100 gap-4">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg">
                            <IndianRupee size={28} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800 tracking-wide">Financial Overview</h2>
                            <p className="text-slate-500 text-sm">Manage student fees and collections</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
                        <div className="p-4 bg-emerald-50 rounded-full text-emerald-600">
                            <TrendingUp size={24} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500">Total Collected</p>
                            <h3 className="text-2xl font-bold text-slate-800">৳ {summary.total_paid.toLocaleString()}</h3>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
                        <div className="p-4 bg-rose-50 rounded-full text-rose-600">
                            <TrendingDown size={24} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500">Total Due Outstanding</p>
                            <h3 className="text-2xl font-bold text-slate-800">৳ {(summary.total_amount - summary.total_paid).toLocaleString()}</h3>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                        <h3 className="font-bold text-slate-800 text-lg">Fee Records</h3>
                        <div className="relative w-full sm:w-64">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search Name or Roll..."
                                className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                                    <th className="py-3 px-6 font-semibold">Student</th>
                                    <th className="py-3 px-6 font-semibold">Semester</th>
                                    <th className="py-3 px-6 font-semibold text-right">Total Fee</th>
                                    <th className="py-3 px-6 font-semibold text-right">Paid</th>
                                    <th className="py-3 px-6 font-semibold text-right">Due</th>
                                    <th className="py-3 px-6 font-semibold text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredFees.map((fee) => (
                                    <tr key={fee.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="py-4 px-6">
                                            <div className="font-medium text-slate-800">{fee.student_name}</div>
                                            <div className="text-xs text-slate-500">Roll: {fee.roll}</div>
                                        </td>
                                        <td className="py-4 px-6 text-slate-600 font-medium">{fee.semester}</td>
                                        <td className="py-4 px-6 text-right text-slate-600">৳ {fee.amount.toLocaleString()}</td>
                                        <td className="py-4 px-6 text-right text-emerald-600 font-medium">৳ {fee.paid_amount.toLocaleString()}</td>
                                        <td className="py-4 px-6 text-right text-rose-600 font-medium">৳ {(fee.amount - fee.paid_amount).toLocaleString()}</td>
                                        <td className="py-4 px-6 text-center">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${getStatusStyle(fee.status)}`}>
                                                {fee.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    }

    // ----------------------------------------------------------------------
    // STUDENT VIEW
    // ----------------------------------------------------------------------
    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between md:items-center bg-white p-6 rounded-xl shadow-sm border border-slate-100 gap-4">
                <div className="flex items-center space-x-4">
                    <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg">
                        <IndianRupee size={28} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 tracking-wide">My Financial Profile</h2>
                        <p className="text-slate-500 text-sm">View your semester fees and payment status</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {studentFees.map((fee) => {
                    const due = fee.amount - fee.paid_amount;
                    const progress = (fee.paid_amount / fee.amount) * 100;

                    return (
                        <div key={fee.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 relative overflow-hidden group">

                            {/* Top decorative bar */}
                            <div className={`absolute top-0 left-0 right-0 h-1.5 ${fee.status === 'paid' ? 'bg-emerald-500' : fee.status === 'partial' ? 'bg-amber-400' : 'bg-rose-500'}`}></div>

                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-800 mb-1">{fee.semester} Semester Fee</h3>
                                    <div className="flex items-center text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded w-fit">
                                        <Clock size={12} className="mr-1" />
                                        Due automatically by {new Date(fee.due_date).toLocaleDateString()}
                                    </div>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusStyle(fee.status)}`}>
                                    {fee.status}
                                </span>
                            </div>

                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between items-end border-b border-dashed border-slate-200 pb-2">
                                    <span className="text-slate-500">Total Amount</span>
                                    <span className="font-semibold text-slate-800">৳ {fee.amount.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-end border-b border-dashed border-slate-200 pb-2">
                                    <span className="text-slate-500">Paid Amount</span>
                                    <span className="font-semibold text-emerald-600">৳ {fee.paid_amount.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-end pb-2">
                                    <span className="text-slate-500 font-medium">Due Balance</span>
                                    <span className={`font-bold text-lg ${due > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                                        ৳ {due.toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            {/* Progress bar */}
                            <div className="w-full bg-slate-100 rounded-full h-2 mb-2">
                                <div className={`h-2 rounded-full transition-all duration-1000 ${fee.status === 'paid' ? 'bg-emerald-500' : 'bg-amber-400'}`} style={{ width: `${progress}%` }}></div>
                            </div>
                            <div className="text-right text-xs text-slate-400 font-medium">{Math.round(progress)}% Paid</div>

                            {due > 0 && (
                                <button
                                    onClick={() => toast.info('Payment Gateway Integration is coming soon!')}
                                    className="w-full mt-6 bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 rounded-lg transition-colors"
                                >
                                    Pay Now via Gateway
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default FeesManagement;
