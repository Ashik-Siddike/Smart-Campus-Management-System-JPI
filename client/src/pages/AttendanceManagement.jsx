import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import {
    Calendar as CalendarIcon, Filter, CheckCircle, XCircle, Users,
    FileSpreadsheet, BookOpen, PlusCircle, Trash2, History,
    ClipboardList, X, Loader2, TrendingUp, AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const DEPARTMENTS = ['Computer', 'Electrical', 'Civil', 'Mechanical', 'Electronics', 'Power', 'Telecommunication'];
const SEMESTERS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

/* ── Add Subject Modal ── */
function AddSubjectModal({ department, semester, onClose, onAdded }) {
    const [name, setName] = useState('');
    const [code, setCode] = useState('');
    const [saving, setSaving] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return toast.error('Subject name is required');
        setSaving(true);
        try {
            await api.post('/subjects', { name: name.trim(), code: code.trim(), department, semester });
            toast.success('Subject added!');
            onAdded();
            onClose();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to add subject');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
                <div className="flex items-center justify-between p-5 border-b border-slate-100">
                    <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                        <BookOpen size={18} className="text-blue-500" /> Add New Subject
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
                </div>
                <form onSubmit={submit} className="p-5 space-y-4">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="bg-slate-50 rounded-lg px-3 py-2">
                            <span className="text-slate-400 text-xs">Department</span>
                            <div className="font-semibold text-slate-700">{department}</div>
                        </div>
                        <div className="bg-slate-50 rounded-lg px-3 py-2">
                            <span className="text-slate-400 text-xs">Semester</span>
                            <div className="font-semibold text-slate-700">{semester} Semester</div>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Subject Name *</label>
                        <input value={name} onChange={e => setName(e.target.value)} required
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                            placeholder="e.g. Data Structures" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Subject Code (optional)</label>
                        <input value={code} onChange={e => setCode(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                            placeholder="e.g. CST-201" />
                    </div>
                    <div className="flex gap-3 pt-1">
                        <button type="button" onClick={onClose}
                            className="flex-1 px-4 py-2 border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-50 text-sm font-medium">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving}
                            className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60">
                            {saving && <Loader2 size={14} className="animate-spin" />} Add Subject
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/* ── Main Component ── */
const AttendanceManagement = () => {
    const { user } = useContext(AuthContext);
    const isTeacherOrAdmin = user.role === 'teacher' || user.role === 'admin';

    const [activeTab, setActiveTab] = useState('mark'); // 'mark' | 'history' | 'subjects'

    // Filters
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [department, setDepartment] = useState(user.department || 'Computer');
    const [shift, setShift] = useState(user.shift || '');
    const [semester, setSemester] = useState(user.semester || '');
    const [selectedSubject, setSelectedSubject] = useState('');

    // Data
    const [subjects, setSubjects] = useState([]);
    const [students, setStudents] = useState([]);
    const [attendanceData, setAttendanceData] = useState({});
    const [alreadyMarked, setAlreadyMarked] = useState(false);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [showAddSubject, setShowAddSubject] = useState(false);

    // History
    const [historyUserId, setHistoryUserId] = useState(user.role === 'student' ? user.id : '');
    const [historyData, setHistoryData] = useState(null);
    const [historyLoading, setHistoryLoading] = useState(false);

    // Load subjects when dept/semester changes
    useEffect(() => {
        if (department && semester) {
            fetchSubjects();
            setSelectedSubject('');
        }
    }, [department, semester]);

    // Load students + existing attendance when all criteria selected
    useEffect(() => {
        if (department && shift && semester && selectedSubject && date) {
            fetchStudentsAndAttendance();
        } else {
            setStudents([]);
            setAttendanceData({});
        }
    }, [date, department, shift, semester, selectedSubject]);

    // Auto load history for students
    useEffect(() => {
        if (activeTab === 'history' && historyUserId) {
            fetchHistory(historyUserId);
        }
    }, [activeTab, historyUserId]);

    const fetchSubjects = async () => {
        try {
            const { data } = await api.get(`/subjects?department=${department}&semester=${semester}`);
            setSubjects(data);
        } catch (err) {
            console.error('Failed to fetch subjects', err);
        }
    };

    const fetchStudentsAndAttendance = async () => {
        setLoading(true);
        try {
            // Get students
            const { data: studentList } = await api.get(
                `/users?role=student&department=${department}&shift=${shift}`
            );
            setStudents(studentList);

            // Get existing attendance for this session
            const { data: existing } = await api.get(
                `/attendance?date=${date}&department=${department}&shift=${shift}&semester=${semester}&subject_name=${encodeURIComponent(selectedSubject)}`
            );

            const newData = {};
            if (existing.length > 0) {
                setAlreadyMarked(true);
                existing.forEach(rec => { newData[rec.user_id] = rec.status; });
            } else {
                setAlreadyMarked(false);
                // Default all to present
                studentList.forEach(s => { newData[s.id] = 'present'; });
            }
            setAttendanceData(newData);
        } catch (err) {
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const fetchHistory = async (userId) => {
        setHistoryLoading(true);
        try {
            const { data } = await api.get(`/attendance/history/${userId}`);
            setHistoryData(data);
        } catch (err) {
            toast.error('Failed to load history');
        } finally {
            setHistoryLoading(false);
        }
    };

    const handleStatusChange = (userId, status) => {
        setAttendanceData(prev => ({ ...prev, [userId]: status }));
    };

    const markAll = (status) => {
        const newData = {};
        students.forEach(s => { newData[s.id] = status; });
        setAttendanceData(newData);
    };

    const handleSubmit = async () => {
        if (!selectedSubject) { toast.error('Please select a subject first'); return; }
        if (students.length === 0) { toast.error('No students found'); return; }

        setSubmitting(true);
        try {
            const subjectObj = subjects.find(s => s.name === selectedSubject);
            const records = students.map(s => ({
                user_id: s.id,
                status: attendanceData[s.id] || 'present'
            }));

            await api.post('/attendance', {
                date,
                subject_id: subjectObj?.id || null,
                subject_name: selectedSubject,
                department,
                shift,
                semester,
                records
            });

            toast.success(`Attendance saved for ${selectedSubject}!`);
            setAlreadyMarked(true);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save attendance');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteSubject = async (id) => {
        if (!confirm('Delete this subject?')) return;
        try {
            await api.delete(`/subjects/${id}`);
            toast.success('Subject deleted');
            fetchSubjects();
        } catch {
            toast.error('Failed to delete');
        }
    };

    const exportExcel = () => {
        if (students.length === 0) { toast.warning('No data to export'); return; }
        const wsData = students.map(s => ({
            'Roll': s.roll || '-',
            'Name': s.name,
            'Subject': selectedSubject,
            'Status': attendanceData[s.id] || 'present',
            'Date': date,
            'Department': department,
            'Shift': shift,
            'Semester': semester
        }));
        const ws = XLSX.utils.json_to_sheet(wsData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Attendance');
        const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        saveAs(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
            `Attendance_${selectedSubject}_${date}.xlsx`);
        toast.success('Excel exported!');
    };

    const presentCount = students.filter(s => attendanceData[s.id] === 'present' || (!attendanceData[s.id] && alreadyMarked === false)).length;
    const absentCount = students.length - students.filter(s => (attendanceData[s.id] || 'present') === 'present').length;

    return (
        <div className="space-y-6">
            {showAddSubject && department && semester && (
                <AddSubjectModal department={department} semester={semester}
                    onClose={() => setShowAddSubject(false)}
                    onAdded={fetchSubjects} />
            )}

            {/* Header */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <CalendarIcon size={22} className="text-blue-600" /> Attendance Management
                    </h2>
                    <p className="text-slate-400 text-sm mt-0.5">Subject-wise attendance tracking</p>
                </div>
                {isTeacherOrAdmin && (
                    <button onClick={exportExcel}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors">
                        <FileSpreadsheet size={16} /> Export Excel
                    </button>
                )}
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="flex border-b border-slate-100">
                    {[
                        { id: 'mark', label: 'Mark Attendance', icon: ClipboardList, show: isTeacherOrAdmin },
                        { id: 'history', label: 'Attendance History', icon: History, show: true },
                        { id: 'subjects', label: 'Manage Subjects', icon: BookOpen, show: isTeacherOrAdmin },
                    ].filter(t => t.show).map(tab => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-colors border-b-2 ${activeTab === tab.id
                                ? 'border-blue-600 text-blue-600 bg-blue-50/50'
                                : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                            <tab.icon size={16} />{tab.label}
                        </button>
                    ))}
                </div>

                {/* ── TAB: MARK ATTENDANCE ── */}
                {activeTab === 'mark' && isTeacherOrAdmin && (
                    <div className="p-6 space-y-5">
                        {/* Filter Row */}
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Date</label>
                                <input type="date" value={date} onChange={e => setDate(e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Department</label>
                                <select value={department} onChange={e => setDepartment(e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm bg-white">
                                    <option value="">Select...</option>
                                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Shift</label>
                                <select value={shift} onChange={e => setShift(e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm bg-white">
                                    <option value="">Select...</option>
                                    <option value="1st Shift">1st Shift</option>
                                    <option value="2nd Shift">2nd Shift</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Semester</label>
                                <select value={semester} onChange={e => setSemester(e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm bg-white">
                                    <option value="">Select...</option>
                                    {SEMESTERS.map(s => <option key={s} value={s}>{s} Sem</option>)}
                                </select>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-xs font-medium text-slate-500 mb-1">Subject *</label>
                                <div className="flex gap-2">
                                    <select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}
                                        className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm bg-white ${!selectedSubject ? 'border-amber-400 bg-amber-50' : 'border-slate-300'}`}>
                                        <option value="">-- Select Subject --</option>
                                        {subjects.map(s => <option key={s.id} value={s.name}>{s.name}{s.code ? ` (${s.code})` : ''}</option>)}
                                    </select>
                                    {department && semester && (
                                        <button onClick={() => setShowAddSubject(true)} title="Add subject"
                                            className="px-2.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg border border-blue-200 transition-colors">
                                            <PlusCircle size={18} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {!selectedSubject && (
                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-center gap-2 text-amber-700 text-sm">
                                <AlertCircle size={16} /> Please select a subject to load students
                            </div>
                        )}

                        {/* Student List */}
                        {selectedSubject && department && shift && semester && (
                            <>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                            <Users size={16} className="text-blue-500" /> {students.length} Students
                                        </span>
                                        {alreadyMarked && (
                                            <span className="px-2 py-0.5 text-xs font-semibold bg-green-100 text-green-700 rounded-full">
                                                ✓ Already Marked
                                            </span>
                                        )}
                                        {students.length > 0 && (
                                            <span className="text-xs text-slate-400">
                                                Present: <span className="text-green-600 font-bold">{students.filter(s => (attendanceData[s.id] || 'present') === 'present').length}</span> /
                                                Absent: <span className="text-red-500 font-bold">{students.filter(s => (attendanceData[s.id] || 'present') === 'absent').length}</span>
                                            </span>
                                        )}
                                    </div>
                                    {students.length > 0 && (
                                        <div className="flex gap-2">
                                            <button onClick={() => markAll('present')}
                                                className="px-3 py-1.5 text-xs font-medium bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100">
                                                ✓ All Present
                                            </button>
                                            <button onClick={() => markAll('absent')}
                                                className="px-3 py-1.5 text-xs font-medium bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100">
                                                ✗ All Absent
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {loading ? (
                                    <div className="py-12 text-center"><Loader2 size={24} className="animate-spin mx-auto text-blue-500" /></div>
                                ) : students.length === 0 ? (
                                    <div className="py-12 text-center text-slate-400">No students found for selected criteria.</div>
                                ) : (
                                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                                        <table className="w-full text-left">
                                            <thead>
                                                <tr className="bg-slate-50 border-b border-slate-200">
                                                    <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">#</th>
                                                    <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Roll</th>
                                                    <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</th>
                                                    <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Attendance</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {students.map((student, idx) => {
                                                    const status = attendanceData[student.id] || 'present';
                                                    return (
                                                        <tr key={student.id}
                                                            className={`transition-colors ${status === 'present' ? 'hover:bg-green-50/30' : 'hover:bg-red-50/30 bg-red-50/10'}`}>
                                                            <td className="py-3 px-4 text-sm text-slate-400">{idx + 1}</td>
                                                            <td className="py-3 px-4 text-sm font-medium text-slate-700">{student.roll || '—'}</td>
                                                            <td className="py-3 px-4 text-sm text-slate-600">{student.name}</td>
                                                            <td className="py-3 px-4 text-center">
                                                                <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-100">
                                                                    <button onClick={() => handleStatusChange(student.id, 'present')}
                                                                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1 ${status === 'present' ? 'bg-white text-green-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>
                                                                        <CheckCircle size={13} /> Present
                                                                    </button>
                                                                    <button onClick={() => handleStatusChange(student.id, 'absent')}
                                                                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1 ${status === 'absent' ? 'bg-white text-red-500 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>
                                                                        <XCircle size={13} /> Absent
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {students.length > 0 && (
                                    <div className="flex justify-end pt-2">
                                        <button onClick={handleSubmit} disabled={submitting}
                                            className="px-6 py-2.5 rounded-xl text-white font-semibold bg-blue-600 hover:bg-blue-700 disabled:opacity-60 flex items-center gap-2 shadow-md transition-colors">
                                            {submitting && <Loader2 size={16} className="animate-spin" />}
                                            {alreadyMarked ? 'Update Attendance' : 'Save Attendance'}
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}

                {/* ── TAB: HISTORY ── */}
                {activeTab === 'history' && (
                    <div className="p-6 space-y-5">
                        {/* Student selector for admin/teacher */}
                        {isTeacherOrAdmin && (
                            <div className="flex gap-3 items-end">
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Enter Student User ID</label>
                                    <input type="number" placeholder="User ID..." value={historyUserId}
                                        onChange={e => setHistoryUserId(e.target.value)}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm" />
                                </div>
                                <button onClick={() => historyUserId && fetchHistory(historyUserId)}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
                                    Load
                                </button>
                            </div>
                        )}

                        {historyLoading ? (
                            <div className="py-12 text-center"><Loader2 size={24} className="animate-spin mx-auto text-blue-500" /></div>
                        ) : historyData ? (
                            <>
                                {/* Overall Stats */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {[
                                        { label: 'Total Classes', value: historyData.overall.total, color: 'blue' },
                                        { label: 'Present', value: historyData.overall.present, color: 'green' },
                                        { label: 'Absent', value: historyData.overall.absent, color: 'red' },
                                        { label: 'Overall %', value: `${historyData.overall.percentage}%`, color: parseFloat(historyData.overall.percentage) >= 75 ? 'green' : 'red' },
                                    ].map(stat => (
                                        <div key={stat.label} className={`bg-${stat.color}-50 border border-${stat.color}-200 rounded-xl p-4 text-center`}>
                                            <div className={`text-2xl font-bold text-${stat.color}-600`}>{stat.value}</div>
                                            <div className={`text-xs font-medium text-${stat.color}-500 mt-1`}>{stat.label}</div>
                                        </div>
                                    ))}
                                </div>

                                {/* Subject-wise table */}
                                {historyData.bySubject.length > 0 && (
                                    <div>
                                        <h4 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
                                            <TrendingUp size={16} className="text-blue-500" /> Subject-wise Attendance
                                        </h4>
                                        <div className="overflow-x-auto border border-slate-200 rounded-xl">
                                            <table className="w-full text-left">
                                                <thead>
                                                    <tr className="bg-slate-50 border-b border-slate-200">
                                                        <th className="py-2.5 px-4 text-xs font-semibold text-slate-500 uppercase">Subject</th>
                                                        <th className="py-2.5 px-4 text-xs font-semibold text-slate-500 uppercase text-center">Total</th>
                                                        <th className="py-2.5 px-4 text-xs font-semibold text-slate-500 uppercase text-center">Present</th>
                                                        <th className="py-2.5 px-4 text-xs font-semibold text-slate-500 uppercase text-center">%</th>
                                                        <th className="py-2.5 px-4 text-xs font-semibold text-slate-500 uppercase">Progress</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {historyData.bySubject.map((sub, i) => {
                                                        const pct = parseFloat(sub.percentage);
                                                        const color = pct >= 75 ? 'bg-green-500' : pct >= 60 ? 'bg-amber-500' : 'bg-red-500';
                                                        return (
                                                            <tr key={i} className="hover:bg-slate-50">
                                                                <td className="py-3 px-4 font-medium text-slate-700 text-sm">{sub.subject_name}</td>
                                                                <td className="py-3 px-4 text-center text-sm text-slate-600">{sub.total_classes}</td>
                                                                <td className="py-3 px-4 text-center text-sm text-green-600 font-semibold">{sub.present_count}</td>
                                                                <td className="py-3 px-4 text-center text-sm">
                                                                    <span className={`font-bold ${pct >= 75 ? 'text-green-600' : pct >= 60 ? 'text-amber-500' : 'text-red-500'}`}>
                                                                        {pct}%
                                                                    </span>
                                                                </td>
                                                                <td className="py-3 px-4 w-32">
                                                                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                                                        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {/* Recent Records */}
                                {historyData.recentRecords.length > 0 && (
                                    <div>
                                        <h4 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
                                            <History size={16} className="text-blue-500" /> Recent Records
                                        </h4>
                                        <div className="overflow-x-auto border border-slate-200 rounded-xl">
                                            <table className="w-full text-left">
                                                <thead>
                                                    <tr className="bg-slate-50 border-b border-slate-200">
                                                        <th className="py-2.5 px-4 text-xs font-semibold text-slate-500 uppercase">Date</th>
                                                        <th className="py-2.5 px-4 text-xs font-semibold text-slate-500 uppercase">Subject</th>
                                                        <th className="py-2.5 px-4 text-xs font-semibold text-slate-500 uppercase">Semester</th>
                                                        <th className="py-2.5 px-4 text-xs font-semibold text-slate-500 uppercase text-center">Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {historyData.recentRecords.map((rec, i) => (
                                                        <tr key={i} className="hover:bg-slate-50">
                                                            <td className="py-2.5 px-4 text-sm text-slate-600">{new Date(rec.date).toLocaleDateString('en-BD')}</td>
                                                            <td className="py-2.5 px-4 text-sm font-medium text-slate-700">{rec.subject_name}</td>
                                                            <td className="py-2.5 px-4 text-sm text-slate-500">{rec.semester}</td>
                                                            <td className="py-2.5 px-4 text-center">
                                                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${rec.status === 'present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                                    {rec.status === 'present' ? <CheckCircle size={11} /> : <XCircle size={11} />}
                                                                    {rec.status}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {historyData.overall.total === 0 && (
                                    <div className="text-center py-12 text-slate-400">No attendance records found.</div>
                                )}
                            </>
                        ) : (
                            <div className="text-center py-12 text-slate-400">
                                {user.role === 'student' ? 'Loading your attendance...' : 'Enter a student ID and click Load to see history.'}
                            </div>
                        )}
                    </div>
                )}

                {/* ── TAB: MANAGE SUBJECTS ── */}
                {activeTab === 'subjects' && isTeacherOrAdmin && (
                    <div className="p-6 space-y-5">
                        <div className="flex flex-col sm:flex-row gap-3 items-end">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Department</label>
                                <select value={department} onChange={e => setDepartment(e.target.value)}
                                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none">
                                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Semester</label>
                                <select value={semester} onChange={e => setSemester(e.target.value)}
                                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none">
                                    <option value="">All Semesters</option>
                                    {SEMESTERS.map(s => <option key={s} value={s}>{s} Semester</option>)}
                                </select>
                            </div>
                            <button onClick={() => setShowAddSubject(true)}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center gap-2">
                                <PlusCircle size={16} /> Add Subject
                            </button>
                        </div>

                        {subjects.length === 0 ? (
                            <div className="text-center py-12 text-slate-400">
                                No subjects found. Add one with the button above.
                            </div>
                        ) : (
                            <div className="overflow-x-auto border border-slate-200 rounded-xl">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200">
                                            <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Subject Name</th>
                                            <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Code</th>
                                            <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Department</th>
                                            <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Semester</th>
                                            {user.role === 'admin' && <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase text-right">Action</th>}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {subjects.map(sub => (
                                            <tr key={sub.id} className="hover:bg-slate-50">
                                                <td className="py-3 px-4 font-medium text-slate-700 text-sm">{sub.name}</td>
                                                <td className="py-3 px-4 text-sm text-slate-500">{sub.code || '—'}</td>
                                                <td className="py-3 px-4 text-sm text-slate-500">{sub.department}</td>
                                                <td className="py-3 px-4 text-sm text-slate-500">{sub.semester} Semester</td>
                                                {user.role === 'admin' && (
                                                    <td className="py-3 px-4 text-right">
                                                        <button onClick={() => handleDeleteSubject(sub.id)}
                                                            className="text-red-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-colors">
                                                            <Trash2 size={15} />
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AttendanceManagement;
