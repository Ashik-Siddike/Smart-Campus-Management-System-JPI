import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { UserPlus, Search, Shield, GraduationCap, Users as UsersIcon, Pencil, Trash2, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const DEPARTMENTS = ['CST', 'ET', 'CT', 'EnT', 'TcT', 'PT', 'MT'];
const SHIFTS = ['1st Shift', '2nd Shift'];
const SEMESTERS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

const emptyForm = { name: '', roll: '', department: '', shift: '', semester: '', role: 'student', password: '' };

/* ── Modal ── */
function UserModal({ mode, userData, onClose, onSave }) {
    const [form, setForm] = useState(userData || emptyForm);
    const [saving, setSaving] = useState(false);

    const handle = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (mode === 'add') {
                await api.post('/users', form);
                toast.success('User created successfully!');
            } else {
                const payload = { ...form };
                if (!payload.password) delete payload.password; // don't update password if empty
                await api.put(`/users/${userData.id}`, payload);
                toast.success('User updated successfully!');
            }
            onSave();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Operation failed');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
                <div className="flex items-center justify-between p-6 border-b border-slate-100">
                    <h3 className="text-lg font-bold text-slate-800">{mode === 'add' ? 'Add New User' : 'Edit User'}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={20} /></button>
                </div>
                <form onSubmit={submit} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
                            <input name="name" value={form.name} onChange={handle} required
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Enter full name" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Role *</label>
                            <select name="role" value={form.role} onChange={handle}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
                                <option value="student">Student</option>
                                <option value="teacher">Teacher</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                            <select name="department" value={form.department} onChange={handle}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
                                <option value="">Select Dept.</option>
                                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                        {form.role === 'student' && <>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Roll Number *</label>
                                <input name="roll" value={form.roll} onChange={handle}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="e.g. 101010" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Shift</label>
                                <select name="shift" value={form.shift} onChange={handle}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
                                    <option value="">Select Shift</option>
                                    {SHIFTS.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Semester</label>
                                <select name="semester" value={form.semester} onChange={handle}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
                                    <option value="">Select Semester</option>
                                    {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                        </>}
                        <div className={form.role === 'student' ? '' : 'col-span-2'}>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Password {mode === 'edit' && <span className="text-slate-400 font-normal">(leave blank to keep)</span>}
                            </label>
                            <input name="password" type="password" value={form.password} onChange={handle}
                                required={mode === 'add'}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="••••••••" />
                        </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose}
                            className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving}
                            className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg transition-colors font-medium flex items-center justify-center gap-2">
                            {saving && <Loader2 size={16} className="animate-spin" />}
                            {mode === 'add' ? 'Create User' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/* ── Confirm Delete Modal ── */
function DeleteModal({ userName, onConfirm, onClose, deleting }) {
    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
                <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Trash2 size={24} className="text-red-500" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Delete User?</h3>
                <p className="text-slate-500 text-sm mb-6">
                    Are you sure you want to delete <span className="font-semibold text-slate-700">{userName}</span>? This action cannot be undone.
                </p>
                <div className="flex gap-3">
                    <button onClick={onClose} className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium">
                        Cancel
                    </button>
                    <button onClick={onConfirm} disabled={deleting}
                        className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white rounded-lg transition-colors font-medium flex items-center justify-center gap-2">
                        {deleting && <Loader2 size={16} className="animate-spin" />}
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ── Main Component ── */
const UsersManagement = () => {
    const { user } = useContext(AuthContext);
    const [usersList, setUsersList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterRole, setFilterRole] = useState('');
    const [search, setSearch] = useState('');
    const [modal, setModal] = useState(null); // null | { type: 'add' | 'edit' | 'delete', data?: ... }
    const [deleting, setDeleting] = useState(false);

    useEffect(() => { fetchUsers(); }, [filterRole]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const endpoint = filterRole ? `/users?role=${filterRole}` : '/users';
            const { data } = await api.get(endpoint);
            setUsersList(data);
        } catch (error) {
            toast.error('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await api.delete(`/users/${modal.data.id}`);
            toast.success('User deleted successfully!');
            setModal(null);
            fetchUsers();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Delete failed');
        } finally {
            setDeleting(false);
        }
    };

    const filteredUsers = usersList.filter(u =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        (u.department && u.department.toLowerCase().includes(search.toLowerCase())) ||
        (u.roll && u.roll.includes(search))
    );

    const roleBadge = (role) => {
        const map = {
            admin: 'bg-purple-100 text-purple-800',
            teacher: 'bg-indigo-100 text-indigo-800',
            student: 'bg-blue-100 text-blue-800',
        };
        const icons = { admin: <Shield size={12} className="mr-1" />, teacher: <UsersIcon size={12} className="mr-1" />, student: <GraduationCap size={12} className="mr-1" /> };
        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${map[role]}`}>
                {icons[role]}{role}
            </span>
        );
    };

    return (
        <div className="space-y-6">
            {/* Modals */}
            {modal?.type === 'add' && (
                <UserModal mode="add" onClose={() => setModal(null)} onSave={() => { setModal(null); fetchUsers(); }} />
            )}
            {modal?.type === 'edit' && (
                <UserModal mode="edit" userData={modal.data} onClose={() => setModal(null)} onSave={() => { setModal(null); fetchUsers(); }} />
            )}
            {modal?.type === 'delete' && (
                <DeleteModal userName={modal.data.name} onClose={() => setModal(null)} onConfirm={handleDelete} deleting={deleting} />
            )}

            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800 tracking-wide">Users Management</h2>
                {user.role === 'admin' && (
                    <button onClick={() => setModal({ type: 'add' })}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors shadow-sm">
                        <UserPlus size={18} />
                        <span>Add User</span>
                    </button>
                )}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                {/* Filters */}
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input type="text" placeholder="Search by name, roll, or department..."
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            value={search} onChange={(e) => setSearch(e.target.value)} />
                    </div>
                    <select className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white min-w-[150px]"
                        value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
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
                                <th className="py-3 px-4 font-semibold text-sm">Roll / Shift</th>
                                {user.role === 'admin' && (
                                    <th className="py-3 px-4 font-semibold text-sm text-right">Actions</th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" className="text-center py-12">
                                    <Loader2 size={24} className="animate-spin mx-auto text-blue-500" />
                                </td></tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr><td colSpan="5" className="text-center py-12 text-slate-400">No users found.</td></tr>
                            ) : (
                                filteredUsers.map((u) => (
                                    <tr key={u.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                        <td className="py-4 px-4">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs uppercase">
                                                    {u.name.substring(0, 2)}
                                                </div>
                                                <span className="font-medium text-slate-700">{u.name}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">{roleBadge(u.role)}</td>
                                        <td className="py-4 px-4 text-slate-600">{u.department || <span className="text-slate-300">—</span>}</td>
                                        <td className="py-4 px-4 text-slate-600 text-sm">
                                            {u.role === 'student' ? (
                                                <div>
                                                    <div>R: <span className="font-medium">{u.roll}</span></div>
                                                    <div className="text-xs text-slate-400">{u.shift}</div>
                                                </div>
                                            ) : <span className="text-slate-300">—</span>}
                                        </td>
                                        {user.role === 'admin' && (
                                            <td className="py-4 px-4 text-right">
                                                <button onClick={() => setModal({ type: 'edit', data: { ...u, password: '' } })}
                                                    className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-800 text-sm font-medium mr-3 hover:bg-blue-50 px-2.5 py-1.5 rounded-lg transition-colors">
                                                    <Pencil size={14} /> Edit
                                                </button>
                                                <button onClick={() => setModal({ type: 'delete', data: u })}
                                                    className="inline-flex items-center gap-1.5 text-red-500 hover:text-red-700 text-sm font-medium hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition-colors">
                                                    <Trash2 size={14} /> Delete
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="mt-4 text-sm text-slate-400 text-right">
                    {!loading && `${filteredUsers.length} user${filteredUsers.length !== 1 ? 's' : ''} found`}
                </div>
            </div>
        </div>
    );
};

export default UsersManagement;
