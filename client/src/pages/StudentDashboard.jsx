import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, FileText, CheckCircle, Percent } from 'lucide-react';
import api from '../services/api';

const StudentDashboard = () => {
    const { user } = useContext(AuthContext);
    const [attendance, setAttendance] = useState(null);

    useEffect(() => {
        const fetchAttendance = async () => {
            try {
                const { data } = await api.get(`/attendance/student/${user.id}`);
                setAttendance(data);
            } catch (error) {
                console.error('Failed to fetch attendance', error);
            }
        };
        fetchAttendance();
    }, [user.id]);

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800 tracking-wide">Student Profile</h2>

            {/* Profile Header */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="bg-blue-600 p-6 flex items-center space-x-6">
                    <div className="h-24 w-24 rounded-full bg-white flex items-center justify-center shadow-inner">
                        <User size={48} className="text-blue-300" />
                    </div>
                    <div className="text-white">
                        <h3 className="text-2xl font-bold">{user.name}</h3>
                        <p className="text-blue-200">{user.department} Department • {user.semester} • {user.shift}</p>
                        <p className="mt-2 inline-flex items-center px-3 py-1 bg-white/20 rounded-full text-sm font-medium">
                            Roll: {user.roll}
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                {/* Attendance Summary */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-sm font-medium">Total Attendance</p>
                        <p className="text-3xl font-bold text-slate-800 tracking-tight mt-1">
                            {attendance ? attendance.percentage : '0'}%
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                            {attendance?.presentDays || 0} / {attendance?.totalDays || 0} days present
                        </p>
                    </div>
                    <div className="p-4 bg-teal-100 text-teal-600 rounded-full">
                        <Percent size={28} />
                    </div>
                </div>

                {/* Results Card */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-sm font-medium">Semester Results</p>
                        <p className="text-lg font-bold text-slate-800 mt-1">View Marks</p>
                    </div>
                    <div className="p-4 bg-indigo-100 text-indigo-600 rounded-lg">
                        <FileText size={28} />
                    </div>
                </div>

                {/* Fees Status */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-sm font-medium">Fees Status</p>
                        <p className="text-lg font-bold text-green-600 mt-1 flex items-center">
                            <CheckCircle size={18} className="mr-1" />
                            Up to Date
                        </p>
                    </div>
                    <div className="p-4 bg-green-100 text-green-600 rounded-lg">
                        <DollarSign />
                    </div>
                </div>
            </div>
        </div>
    );
};

// Simple placeholder for DollarSign missing above
const DollarSign = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
);

export default StudentDashboard;
