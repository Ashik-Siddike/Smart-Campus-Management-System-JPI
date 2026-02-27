import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Calendar, Users, Bell } from 'lucide-react';

const TeacherDashboard = () => {
    const { user } = useContext(AuthContext);

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800 tracking-wide">Teacher Overview</h2>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col space-y-2">
                <h3 className="text-lg font-semibold text-slate-700">Welcome, {user.name}</h3>
                <p className="text-slate-500">Department: <span className="font-semibold">{user.department}</span></p>
                <p className="text-slate-500">View your assigned subjects, manage student attendance, and upload exam marks from the sidebar.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl flex items-center space-x-4 hover:shadow-md transition-shadow">
                    <div className="p-3 bg-blue-600 text-white rounded-lg">
                        <Users size={24} />
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-800">Assigned Students</h4>
                        <p className="text-sm text-slate-600">View list of students in your department.</p>
                    </div>
                </div>

                <div className="bg-green-50 border border-green-100 p-6 rounded-xl flex items-center space-x-4 hover:shadow-md transition-shadow">
                    <div className="p-3 bg-green-600 text-white rounded-lg">
                        <Calendar size={24} />
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-800">Take Attendance</h4>
                        <p className="text-sm text-slate-600">Mark daily attendance records.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeacherDashboard;
