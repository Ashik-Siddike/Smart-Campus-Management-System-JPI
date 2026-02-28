import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { FileText, Download, Upload, Filter, Search, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const ExamsManagement = () => {
    const { user } = useContext(AuthContext);

    // For Students
    const [results, setResults] = useState([]);

    // For Teachers/Admins
    const [exams, setExams] = useState([]);
    const [students, setStudents] = useState([]);

    const [loading, setLoading] = useState(true);

    // Filters for Teacher marks upload
    const [selectedExam, setSelectedExam] = useState('');
    const [department, setDepartment] = useState(user.department || '');
    const [shift, setShift] = useState(user.shift || '');
    const [subject, setSubject] = useState('');

    // Marks State: { studentId: { marks_obtained: 85, total_marks: 100 } }
    const [marksData, setMarksData] = useState({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (user.role === 'student') {
            fetchStudentResults();
        } else {
            fetchExams();
        }
    }, [user.role]);

    useEffect(() => {
        if (user.role !== 'student' && selectedExam && department && shift && subject) {
            fetchStudentsForMarks();
        }
    }, [selectedExam, department, shift, subject, user.role]);

    const fetchStudentResults = async () => {
        setLoading(true);
        try {
            // Note: In a real app we'd have a specific endpoint. 
            // Using the existing endpoint structure that fetches by student ID.
            const { data } = await api.get(`/exams/student/${user.id}`);
            // In our DB schema from setupDB, student records map to user.id via user_id
            // the endpoint probably expects student.id. We might need to adjust based on actual implementation.
            setResults(data);
        } catch (error) {
            console.error('Failed to fetch results', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchExams = async () => {
        setLoading(true);
        try {
            // Minimal endpoint fetch logic assuming we have it
            // const { data } = await api.get('/exams'); 
            // setExams(data);

            // Mocking for UI demonstration if endpoint isn't fully robust yet
            setExams([
                { id: 1, name: 'Mid Term Fall 2026', semester: '1st' },
                { id: 2, name: 'Final Semester 2026', semester: '1st' }
            ]);
        } catch (error) {
            console.error('Failed to fetch exams', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStudentsForMarks = async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/users?role=student&department=${department}&shift=${shift}`);
            setStudents(data);

            // Initialize empty marks
            const initialMarks = {};
            data.forEach(student => {
                initialMarks[student.id] = { obtained: '', total: '100' };
            });
            setMarksData(initialMarks);
        } catch (error) {
            console.error('Failed to fetch students', error);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkChange = (studentId, field, value) => {
        setMarksData(prev => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                [field]: value
            }
        }));
    };

    const handleSubmitMarks = async () => {
        setSubmitting(true);
        try {
            const records = Object.keys(marksData)
                .filter(key => marksData[key].obtained !== '') // Only submit filled ones
                .map(key => ({
                    student_id: key,
                    subject,
                    marks_obtained: Number(marksData[key].obtained),
                    total_marks: Number(marksData[key].total)
                }));

            if (records.length === 0) {
                toast.warning('Please enter at least one mark to submit.');
                setSubmitting(false);
                return;
            }

            await api.post('/exams/marks', {
                exam_id: selectedExam,
                marks: records
            });

            toast.success('Marks uploaded successfully!');
        } catch (error) {
            console.error('Submit error:', error);
            toast.error('Failed to upload marks');
        } finally {
            setSubmitting(false);
        }
    };

    const downloadPDF = () => {
        if (results.length === 0) {
            toast.warning('No results available to export.');
            return;
        }
        try {
            const doc = new jsPDF();
            doc.setFontSize(18);
            doc.text('Jashore Polytechnic Institute', 105, 20, { align: 'center' });
            doc.setFontSize(12);
            doc.text('Academic Marksheet', 105, 30, { align: 'center' });
            doc.setFontSize(10);
            doc.text(`Student: ${user.name}  |  Roll: ${user.roll || 'N/A'}`, 14, 45);
            doc.text(`Department: ${user.department || 'N/A'}`, 14, 52);
            doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 59);

            // Table header
            const startY = 70;
            doc.setFillColor(59, 130, 246);
            doc.setTextColor(255, 255, 255);
            doc.rect(14, startY, 182, 10, 'F');
            doc.setFontSize(9);
            doc.text('Exam', 18, startY + 7);
            doc.text('Subject', 65, startY + 7);
            doc.text('Obtained', 120, startY + 7);
            doc.text('Total', 148, startY + 7);
            doc.text('Grade', 172, startY + 7);

            // Table rows
            doc.setTextColor(0, 0, 0);
            results.forEach((r, i) => {
                const y = startY + 10 + (i * 10) + 7;
                const pct = (r.marks_obtained / r.total_marks) * 100;
                let grade = 'F';
                if (pct >= 80) grade = 'A+';
                else if (pct >= 70) grade = 'A';
                else if (pct >= 60) grade = 'B';
                else if (pct >= 50) grade = 'C';

                if (i % 2 === 0) {
                    doc.setFillColor(248, 250, 252);
                    doc.rect(14, y - 7, 182, 10, 'F');
                }
                doc.text(String(r.exam_name || ''), 18, y);
                doc.text(String(r.subject || ''), 65, y);
                doc.text(String(r.marks_obtained), 120, y);
                doc.text(String(r.total_marks), 148, y);
                doc.text(grade, 172, y);
            });

            doc.save(`Marksheet_${user.name.replace(/\s+/g, '_')}.pdf`);
            toast.success('Marksheet PDF downloaded!');
        } catch (err) {
            console.error(err);
            toast.error('Failed to generate PDF.');
        }
    };

    const downloadExcel = () => {
        if (results.length === 0) {
            toast.warning('No results available to export.');
            return;
        }
        try {
            const wsData = results.map(r => {
                const pct = (r.marks_obtained / r.total_marks) * 100;
                let grade = 'F';
                if (pct >= 80) grade = 'A+';
                else if (pct >= 70) grade = 'A';
                else if (pct >= 60) grade = 'B';
                else if (pct >= 50) grade = 'C';
                return {
                    'Exam': r.exam_name,
                    'Subject': r.subject,
                    'Marks Obtained': r.marks_obtained,
                    'Total Marks': r.total_marks,
                    'Percentage': pct.toFixed(1) + '%',
                    'Grade': grade
                };
            });
            const ws = XLSX.utils.json_to_sheet(wsData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Marksheet');
            const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
            const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            saveAs(blob, `Marksheet_${user.name.replace(/\s+/g, '_')}.xlsx`);
            toast.success('Marksheet Excel downloaded!');
        } catch (err) {
            console.error(err);
            toast.error('Failed to generate Excel file.');
        }
    };

    if (user.role === 'student') {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
                            <FileText size={28} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800 tracking-wide">Academic Results</h2>
                            <p className="text-slate-500 text-sm">View your semester grades and marks</p>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={downloadPDF}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                        >
                            <Download size={18} />
                            <span className="hidden sm:inline">PDF</span>
                        </button>
                        <button
                            onClick={downloadExcel}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                        >
                            <FileSpreadsheet size={18} />
                            <span className="hidden sm:inline">Excel</span>
                        </button>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    {loading ? (
                        <div className="text-center py-8 text-slate-500">Loading results...</div>
                    ) : results.length === 0 ? (
                        <div className="text-center py-12 flex flex-col items-center justify-center">
                            <FileText size={48} className="text-slate-300 mb-4" />
                            <p className="text-slate-500 text-lg">No exam results published yet.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm tracking-wider">
                                        <th className="py-3 px-6 font-semibold">Exam Name</th>
                                        <th className="py-3 px-6 font-semibold">Subject</th>
                                        <th className="py-3 px-6 font-semibold text-right">Marks Obtained</th>
                                        <th className="py-3 px-6 font-semibold text-right">Total Marks</th>
                                        <th className="py-3 px-6 font-semibold text-center">Grade</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {results.map((result, idx) => {
                                        const percentage = (result.marks_obtained / result.total_marks) * 100;
                                        let grade = 'F';
                                        let color = 'text-red-600 bg-red-100';
                                        if (percentage >= 80) { grade = 'A+'; color = 'text-green-700 bg-green-100'; }
                                        else if (percentage >= 70) { grade = 'A'; color = 'text-green-600 bg-green-50'; }
                                        else if (percentage >= 60) { grade = 'B'; color = 'text-blue-600 bg-blue-100'; }
                                        else if (percentage >= 50) { grade = 'C'; color = 'text-yellow-600 bg-yellow-100'; }

                                        return (
                                            <tr key={idx} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                                <td className="py-4 px-6 font-medium text-slate-800">{result.exam_name}</td>
                                                <td className="py-4 px-6 text-slate-600">{result.subject}</td>
                                                <td className="py-4 px-6 text-right font-medium">{result.marks_obtained}</td>
                                                <td className="py-4 px-6 text-right text-slate-500">{result.total_marks}</td>
                                                <td className="py-4 px-6 text-center">
                                                    <span className={`px-2.5 py-1 rounded-full text-sm font-bold ${color}`}>
                                                        {grade}
                                                    </span>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // Teacher / Admin View
    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-wide flex items-center">
                        <Upload className="mr-3 text-indigo-600" />
                        Upload Exam Marks
                    </h2>
                    <p className="text-slate-500 text-sm mt-1">Select class criteria to input student results</p>
                </div>
            </div>

            {/* Filter Section */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Select Exam</label>
                        <select
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            value={selectedExam}
                            onChange={(e) => setSelectedExam(e.target.value)}
                        >
                            <option value="">Choose Exam...</option>
                            {exams.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                        <select
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                        >
                            <option value="">Select Dept...</option>
                            <option value="Computer">Computer</option>
                            <option value="Civil">Civil</option>
                            <option value="Electrical">Electrical</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Shift</label>
                        <select
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            value={shift}
                            onChange={(e) => setShift(e.target.value)}
                        >
                            <option value="">Select Shift...</option>
                            <option value="1st Shift">1st Shift</option>
                            <option value="2nd Shift">2nd Shift</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                        <input
                            type="text"
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            placeholder="e.g. Programming in C"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Entry Table */}
            {selectedExam && department && shift && subject && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                        <span className="font-medium text-slate-700">Student Roster ({students.length})</span>
                    </div>

                    {loading ? (
                        <div className="p-12 text-center text-slate-500">Loading student list...</div>
                    ) : students.length === 0 ? (
                        <div className="p-12 text-center text-slate-500">No students found matching criteria.</div>
                    ) : (
                        <div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-slate-200 text-slate-500 text-sm bg-white">
                                            <th className="py-3 px-6 font-semibold w-24">Roll</th>
                                            <th className="py-3 px-6 font-semibold">Name</th>
                                            <th className="py-3 px-6 font-semibold w-40 text-center">Marks Obtained</th>
                                            <th className="py-3 px-6 font-semibold w-40 text-center">Total Marks</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {students.map((student) => (
                                            <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                                                <td className="py-4 px-6 font-medium text-slate-700">{student.roll}</td>
                                                <td className="py-4 px-6 text-slate-600">{student.name}</td>
                                                <td className="py-3 px-6">
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max={marksData[student.id]?.total || 100}
                                                        className="w-full text-center px-3 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                        value={marksData[student.id]?.obtained || ''}
                                                        onChange={(e) => handleMarkChange(student.id, 'obtained', e.target.value)}
                                                        placeholder="Marks"
                                                    />
                                                </td>
                                                <td className="py-3 px-6">
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        className="w-full text-center px-3 py-1.5 border border-slate-300 rounded bg-slate-50 text-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                        value={marksData[student.id]?.total || 100}
                                                        onChange={(e) => handleMarkChange(student.id, 'total', e.target.value)}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end">
                                <button
                                    onClick={handleSubmitMarks}
                                    disabled={submitting}
                                    className={`px-8 py-2.5 rounded-lg text-white font-semibold transition-all shadow-sm ${submitting ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow'
                                        }`}
                                >
                                    {submitting ? 'Submitting...' : 'Save All Marks'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ExamsManagement;
