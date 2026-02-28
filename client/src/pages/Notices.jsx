import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { Bell, Plus, Calendar, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const Notices = () => {
    const { user } = useContext(AuthContext);
    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);

    // Form state
    const [showForm, setShowForm] = useState(false);
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchNotices();
    }, []);

    const fetchNotices = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/notices');
            setNotices(data);
        } catch (error) {
            console.error('Failed to fetch notices', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePostNotice = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.post('/notices', { title, message });
            setTitle('');
            setMessage('');
            setShowForm(false);
            toast.success('Notice published successfully!');
            fetchNotices();
        } catch (error) {
            console.error('Error posting notice', error);
            toast.error('Failed to post notice. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="flex items-center space-x-4">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                        <Bell size={28} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 tracking-wide">Campus Notice Board</h2>
                        <p className="text-slate-500 text-sm">Stay updated with the latest announcements.</p>
                    </div>
                </div>

                {user.role === 'admin' && (
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className={`${showForm ? 'bg-slate-200 text-slate-700' : 'bg-blue-600 hover:bg-blue-700 text-white'} px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors`}
                    >
                        {!showForm && <Plus size={18} />}
                        <span>{showForm ? 'Cancel' : 'Post New Notice'}</span>
                    </button>
                )}
            </div>

            {showForm && user.role === 'admin' && (
                <div className="bg-white p-6 justify-center rounded-xl shadow-sm border border-slate-100 transition-all">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                        <AlertCircle className="mr-2 text-blue-600" size={20} />
                        Draft New Announcement
                    </h3>
                    <form onSubmit={handlePostNotice} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                            <input
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                placeholder="E.g., Semester Final Schedule Published"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Message Detail</label>
                            <textarea
                                required
                                rows="4"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none resize-y"
                                placeholder="Write the detailed notice here..."
                            ></textarea>
                        </div>
                        <div className="flex justify-end pt-2">
                            <button
                                type="submit"
                                disabled={submitting}
                                className={`${submitting ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'} text-white font-semibold py-2 px-6 rounded-lg transition-colors shadow-sm`}
                            >
                                {submitting ? 'Posting...' : 'Publish Notice'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-100 shadow-sm">
                        Loading latest notices...
                    </div>
                ) : notices.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col items-center">
                        <Bell size={48} className="text-slate-300 mb-3" />
                        <p>No notices have been published yet.</p>
                    </div>
                ) : (
                    notices.map((notice) => (
                        <div key={notice.id} className="bg-white p-6 justify-center rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden group">

                            {/* Decorative Left Border based on relevance (we could logic this later, using blue statically) */}
                            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-500 group-hover:bg-blue-600 transition-colors"></div>

                            <div className="flex flex-col md:flex-row md:items-center justify-between mb-3 border-b border-slate-50 pb-3">
                                <h3 className="text-xl font-bold text-slate-800">{notice.title}</h3>
                                <div className="flex items-center text-xs text-slate-500 mt-2 md:mt-0 bg-slate-100 px-3 py-1 rounded-full w-fit">
                                    <Calendar size={12} className="mr-1" />
                                    {formatDate(notice.created_at)}
                                </div>
                            </div>

                            <p className="text-slate-600 whitespace-pre-line leading-relaxed">
                                {notice.message}
                            </p>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Notices;
