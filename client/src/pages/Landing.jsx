import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    GraduationCap, Users, BookOpen, CreditCard, ArrowRight, Shield,
    Award, ChevronRight, ChevronDown, Trophy, Star, Quote, MapPin,
    Phone, Mail, Clock, Target, Zap, TrendingUp, HelpCircle, FileText,
    Smartphone, UserCog
} from 'lucide-react';
import InteractiveGlobe from '@/components/ui/InteractiveGlobe';
import DepartmentCarousel from '@/components/ui/DepartmentCarousel';

/* ─── Animated Counter Hook ─── */
function useCounter(target, duration = 2000, start) {
    const [count, setCount] = useState(0);
    useEffect(() => {
        if (!start) return;
        let cur = 0;
        const step = target / (duration / 16);
        const id = setInterval(() => {
            cur += step;
            if (cur >= target) { setCount(target); clearInterval(id); }
            else setCount(Math.floor(cur));
        }, 16);
        return () => clearInterval(id);
    }, [target, duration, start]);
    return count;
}

function StatCard({ icon, value, suffix, label, delay }) {
    const ref = useRef(null);
    const [vis, setVis] = useState(false);
    useEffect(() => {
        const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.5 });
        if (ref.current) obs.observe(ref.current);
        return () => obs.disconnect();
    }, []);
    const c = useCounter(value, 2000, vis);
    return (
        <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.5, delay }} className="text-center p-6 rounded-2xl border border-white/5 bg-white/[0.02]">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto mb-4">{icon}</div>
            <p className="text-3xl sm:text-4xl font-bold text-white mb-1">{c.toLocaleString()}{suffix}</p>
            <p className="text-sm text-slate-400">{label}</p>
        </motion.div>
    );
}

/* ─── FAQ Item (Card style with icon) ─── */
function FaqItem({ icon, question, answer, isOpen, onClick }) {
    return (
        <div className={`rounded-xl border px-5 transition-all duration-300 ${isOpen ? 'border-blue-500/20 bg-blue-500/[0.03] shadow-lg shadow-blue-500/5' : 'border-white/5 bg-white/[0.02] hover:border-white/10'
            }`}>
            <button onClick={onClick} className="w-full flex items-center justify-between py-5 cursor-pointer text-left">
                <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-300 ${isOpen ? 'bg-blue-500/15 text-blue-400' : 'bg-white/5 text-slate-400'
                        }`}>
                        {icon}
                    </div>
                    <span className="font-medium text-white text-[15px]">{question}</span>
                </div>
                <ChevronDown size={16} className={`text-slate-500 shrink-0 ml-4 transition-transform duration-300 ${isOpen ? 'rotate-180 text-blue-400' : ''}`} />
            </button>
            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-48 pb-5' : 'max-h-0'}`}>
                <div className="pl-11">
                    <p className="text-sm text-slate-400 leading-relaxed">{answer}</p>
                </div>
            </div>
        </div>
    );
}

/* ─── Data ─── */
const TESTIMONIALS = [
    { name: "Rahim Uddin", dept: "CST, 7th Semester", text: "The Smart Campus system has made checking attendance and results so much easier. Everything is just a click away!", avatar: "R" },
    { name: "Fatema Akter", dept: "ET, 5th Semester", text: "I love how I can track my fees and download marksheets directly. The interface is modern and intuitive.", avatar: "F" },
    { name: "Md. Kamal Hossain", dept: "Teacher, CT Dept", text: "Managing attendance for 60+ students used to be tedious. This system saves me 30 minutes every day.", avatar: "K" },
    { name: "Sumaiya Islam", dept: "EnT, 3rd Semester", text: "The dark mode and mobile-friendly design make it pleasant to use on my phone at night.", avatar: "S" },
];

const FAQS = [
    { icon: <Clock size={16} />, q: "How do I check my attendance?", a: "Login with your student credentials, navigate to the Attendance section from the sidebar. You'll see your daily and overall attendance percentage for each subject." },
    { icon: <FileText size={16} />, q: "How can I download my marksheet?", a: "Go to Exams & Results, select your semester, and click the Download PDF or Export Excel button to get your marksheet." },
    { icon: <CreditCard size={16} />, q: "How do I pay fees online?", a: "Navigate to the Fees Management section. You'll see your pending dues and payment history. Click 'Pay Now' to proceed with online payment." },
    { icon: <Smartphone size={16} />, q: "Can teachers mark attendance from mobile?", a: "Yes! The entire system is mobile-responsive. Teachers can log in from any device and mark attendance seamlessly." },
    { icon: <UserCog size={16} />, q: "Who do I contact for login issues?", a: "Contact the IT department at Jashore Polytechnic Institute or reach out to your department head for credential reset requests." },
];

/* ─── Landing Component ─── */
const Landing = () => {
    const [openFaq, setOpenFaq] = useState(null);
    const [activeTesti, setActiveTesti] = useState(0);

    useEffect(() => {
        const id = setInterval(() => setActiveTesti(p => (p + 1) % TESTIMONIALS.length), 4000);
        return () => clearInterval(id);
    }, []);

    return (
        <div className="min-h-screen bg-slate-950 text-white overflow-hidden">
            {/* ══════ Navbar ══════ */}
            <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-slate-950/70 border-b border-white/5">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
                            <GraduationCap size={22} className="text-white" />
                        </div>
                        <div>
                            <span className="text-lg font-bold tracking-tight text-white">JPI</span>
                            <span className="text-xs text-slate-400 block -mt-1 tracking-widest uppercase">Smart Campus</span>
                        </div>
                    </div>
                    <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
                        <a href="#departments" className="hover:text-white transition-colors">Departments</a>
                        <a href="#features" className="hover:text-white transition-colors">Features</a>
                        <a href="#about" className="hover:text-white transition-colors">About</a>
                        <a href="#contact" className="hover:text-white transition-colors">Contact</a>
                        <Link to="/login" className="bg-white/10 hover:bg-white/15 text-white px-5 py-2 rounded-full flex items-center gap-2 transition-all border border-white/10">
                            Access Portal <ArrowRight size={14} />
                        </Link>
                    </div>
                    <Link to="/login" className="md:hidden bg-white/10 hover:bg-white/15 text-white px-4 py-2 rounded-full text-sm border border-white/10">Login</Link>
                </div>
            </nav>

            {/* ══════ Hero + Globe ══════ */}
            <section className="relative min-h-screen flex items-center">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-blue-600/10 blur-[120px]" />
                    <div className="absolute bottom-1/4 right-0 w-80 h-80 rounded-full bg-cyan-500/8 blur-[100px]" />
                </div>
                <div className="max-w-7xl mx-auto px-6 w-full pt-24">
                    <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-4">
                        <div className="flex-1 relative z-10 text-center lg:text-left">
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-slate-400 mb-8">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />Jashore Polytechnic Institute
                                </div>
                            </motion.div>
                            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
                                className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-6">
                                Smart Campus<br />
                                <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent">Management</span>
                            </motion.h1>
                            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
                                className="text-base sm:text-lg text-slate-400 max-w-md leading-relaxed mb-10 mx-auto lg:mx-0">
                                A centralized platform for students, teachers, and administrators to manage attendance, results, fees, and campus operations seamlessly.
                            </motion.p>
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
                                className="flex flex-col sm:flex-row items-center gap-4 mb-12 justify-center lg:justify-start">
                                <Link to="/login" className="bg-gradient-to-r from-blue-500 to-cyan-400 text-white px-8 py-3 rounded-full font-semibold flex items-center gap-2 hover:shadow-lg hover:shadow-blue-500/25 transition-all">
                                    Get Started <ArrowRight size={16} />
                                </Link>
                                <a href="#features" className="text-slate-400 hover:text-white flex items-center gap-2 transition-colors">Explore Features <ChevronRight size={14} /></a>
                            </motion.div>
                        </div>
                        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.3 }}
                            className="flex-1 flex items-center justify-center min-h-[350px] lg:min-h-[500px]">
                            <InteractiveGlobe size={540} />
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ══════ Animated Stats ══════ */}
            <section className="relative py-20">
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900/40 to-slate-950" />
                <div className="max-w-6xl mx-auto px-6 relative z-10 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                    <StatCard icon={<Users size={22} />} value={2000} suffix="+" label="Students Enrolled" delay={0} />
                    <StatCard icon={<GraduationCap size={22} />} value={100} suffix="+" label="Expert Faculty" delay={0.1} />
                    <StatCard icon={<Trophy size={22} />} value={50} suffix="+" label="Years of Excellence" delay={0.2} />
                    <StatCard icon={<TrendingUp size={22} />} value={15000} suffix="+" label="Successful Alumni" delay={0.3} />
                </div>
            </section>

            {/* ══════ Departments ══════ */}
            <section id="departments" className="relative py-24">
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900/30 to-slate-950" />
                <div className="max-w-6xl mx-auto px-6 relative z-10">
                    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center mb-12">
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">Our Departments</h2>
                        <p className="text-slate-400 max-w-lg mx-auto">Explore 7 specialized technology departments shaping the next generation of engineers.</p>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.1 }}>
                        <DepartmentCarousel />
                    </motion.div>
                </div>
            </section>

            {/* ══════ Features ══════ */}
            <section id="features" className="relative py-24">
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900/50 to-slate-950" />
                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center mb-16">
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">Everything You Need</h2>
                        <p className="text-slate-400 max-w-lg mx-auto">A unified platform designed to streamline every aspect of campus management.</p>
                    </motion.div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { icon: <Users size={24} />, title: "Attendance Tracking", desc: "Teachers record daily attendance. Students monitor percentages in real-time.", g: "from-blue-500/10 to-blue-500/5", c: "bg-blue-500/10 text-blue-400" },
                            { icon: <BookOpen size={24} />, title: "Results & Exams", desc: "Access semester grades, download marksheets as PDF or Excel reports.", g: "from-purple-500/10 to-purple-500/5", c: "bg-purple-500/10 text-purple-400" },
                            { icon: <CreditCard size={24} />, title: "Fees Management", desc: "View due balances, track payment history, and manage semester fee schedules.", g: "from-emerald-500/10 to-emerald-500/5", c: "bg-emerald-500/10 text-emerald-400" },
                            { icon: <Shield size={24} />, title: "Role-Based Access", desc: "Separate dashboards for students, teachers, and administrators with secure auth.", g: "from-amber-500/10 to-amber-500/5", c: "bg-amber-500/10 text-amber-400" },
                        ].map((f, i) => (
                            <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}
                                className={`group p-6 rounded-2xl border border-white/5 bg-gradient-to-b ${f.g} hover:border-white/10 transition-all duration-300`}>
                                <div className={`w-12 h-12 rounded-xl ${f.c} flex items-center justify-center mb-5`}>{f.icon}</div>
                                <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
                                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══════ Principal's Message ══════ */}
            <section id="about" className="relative py-24">
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900/30 to-slate-950" />
                <div className="max-w-5xl mx-auto px-6 relative z-10">
                    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
                        className="flex flex-col md:flex-row items-center gap-10 p-8 sm:p-12 rounded-3xl border border-white/5 bg-white/[0.02]">
                        <div className="shrink-0">
                            <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-blue-500/30 to-cyan-400/30 border border-white/10 flex items-center justify-center">
                                <GraduationCap size={48} className="text-blue-300" />
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <Quote size={20} className="text-blue-400" />
                                <span className="text-xs text-blue-400 font-semibold tracking-widest uppercase">Principal's Message</span>
                            </div>
                            <p className="text-slate-300 leading-relaxed mb-4 italic">
                                "Jashore Polytechnic Institute has been a beacon of technical education for over five decades. With the Smart Campus Management System, we are embracing digital transformation to provide our students and faculty with world-class tools for academic excellence. Our commitment to innovation and quality education remains unwavering."
                            </p>
                            <p className="font-semibold text-white">Principal</p>
                            <p className="text-sm text-slate-500">Jashore Polytechnic Institute</p>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ══════ Testimonials ══════ */}
            <section className="relative py-24">
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900/40 to-slate-950" />
                <div className="max-w-5xl mx-auto px-6 relative z-10">
                    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center mb-14">
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">What Our Community Says</h2>
                        <p className="text-slate-400 max-w-md mx-auto">Hear from students and teachers who use the system every day.</p>
                    </motion.div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {TESTIMONIALS.map((t, i) => (
                            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}
                                className={`p-6 rounded-2xl border transition-all duration-500 ${i === activeTesti ? 'border-blue-500/30 bg-blue-500/5 shadow-lg shadow-blue-500/5' : 'border-white/5 bg-white/[0.02]'}`}>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-sm font-bold text-white">{t.avatar}</div>
                                    <div><p className="font-medium text-white text-sm">{t.name}</p><p className="text-xs text-slate-500">{t.dept}</p></div>
                                    <Star size={14} className="ml-auto text-amber-400" />
                                </div>
                                <p className="text-sm text-slate-300 leading-relaxed italic">"{t.text}"</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══════ Achievements ══════ */}
            <section className="relative py-24">
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900/30 to-slate-950" />
                <div className="max-w-6xl mx-auto px-6 relative z-10">
                    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center mb-14">
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">Our Achievements</h2>
                        <p className="text-slate-400 max-w-md mx-auto">A legacy of excellence in technical education and student development.</p>
                    </motion.div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            { icon: <Trophy size={24} />, title: "BTEB Recognized", desc: "Affiliated with Bangladesh Technical Education Board for all diploma programs.", clr: "text-amber-400 bg-amber-500/10" },
                            { icon: <Target size={24} />, title: "Skill Competitions", desc: "Regular participation and wins in national and divisional skills competitions.", clr: "text-emerald-400 bg-emerald-500/10" },
                            { icon: <Zap size={24} />, title: "Modern Labs", desc: "State-of-the-art computer, electrical, and mechanical labs for hands-on learning.", clr: "text-blue-400 bg-blue-500/10" },
                            { icon: <Award size={24} />, title: "Industry Partnerships", desc: "Collaborations with leading industries for internship and job placement.", clr: "text-purple-400 bg-purple-500/10" },
                            { icon: <TrendingUp size={24} />, title: "High Employment Rate", desc: "Over 85% of graduates secure employment within one year of completion.", clr: "text-cyan-400 bg-cyan-500/10" },
                            { icon: <Star size={24} />, title: "5-Decade Legacy", desc: "Serving the nation since 1963 with a strong tradition of technical education.", clr: "text-rose-400 bg-rose-500/10" },
                        ].map((a, i) => (
                            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.08 }}
                                className="p-6 rounded-2xl border border-white/5 bg-white/[0.02] hover:border-white/10 transition-all">
                                <div className={`w-11 h-11 rounded-xl ${a.clr} flex items-center justify-center mb-4`}>{a.icon}</div>
                                <h3 className="font-semibold text-white mb-2">{a.title}</h3>
                                <p className="text-sm text-slate-400 leading-relaxed">{a.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══════ FAQ ══════ */}
            <section className="relative py-24">
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900/40 to-slate-950" />
                <div className="max-w-5xl mx-auto px-6 relative z-10">
                    <div className="flex flex-col md:flex-row gap-10 md:gap-16">
                        {/* Left — Sticky Title */}
                        <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
                            className="md:w-1/3">
                            <div className="md:sticky md:top-24">
                                <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-5">
                                    <HelpCircle size={24} />
                                </div>
                                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">Frequently Asked Questions</h2>
                                <p className="text-slate-400 leading-relaxed">
                                    Can't find what you're looking for? Contact our{' '}
                                    <a href="#contact" className="text-blue-400 font-medium hover:underline">support team</a>
                                </p>
                            </div>
                        </motion.div>
                        {/* Right — Accordion Items */}
                        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.1 }}
                            className="md:w-2/3 space-y-3">
                            {FAQS.map((faq, i) => (
                                <FaqItem key={i} icon={faq.icon} question={faq.q} answer={faq.a} isOpen={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? null : i)} />
                            ))}
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ══════ CTA ══════ */}
            <section className="py-24 relative">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-blue-600/5 blur-[120px]" />
                </div>
                <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
                    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-400/20 border border-white/10 flex items-center justify-center mx-auto mb-8">
                            <Award size={28} className="text-blue-400" />
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">Ready to Transform Your Campus?</h2>
                        <p className="text-slate-400 mb-8 max-w-md mx-auto">Join hundreds of students and faculty who are already using the Smart Campus system.</p>
                        <Link to="/login" className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-cyan-400 text-white px-8 py-3 rounded-full font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition-all">
                            Access Portal <ArrowRight size={16} />
                        </Link>
                    </motion.div>
                </div>
            </section>

            {/* ══════ Campus Location ══════ */}
            <section id="contact" className="relative py-24">
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900/30 to-slate-950" />
                <div className="max-w-6xl mx-auto px-6 relative z-10">
                    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center mb-12">
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">Find Us</h2>
                        <p className="text-slate-400 max-w-md mx-auto">Visit Jashore Polytechnic Institute campus.</p>
                    </motion.div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-4">
                            {[
                                { icon: <MapPin size={18} />, label: "Address", value: "Jashore Polytechnic Institute, Jashore, Bangladesh", clr: "bg-blue-500/10 text-blue-400" },
                                { icon: <Phone size={18} />, label: "Phone", value: "+880 421-68387", clr: "bg-emerald-500/10 text-emerald-400" },
                                { icon: <Mail size={18} />, label: "Email", value: "info@jpi.gov.bd", clr: "bg-purple-500/10 text-purple-400" },
                                { icon: <Clock size={18} />, label: "Office Hours", value: "Sun - Thu: 9:00 AM - 5:00 PM", clr: "bg-amber-500/10 text-amber-400" },
                            ].map((c, i) => (
                                <motion.div key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}
                                    className="p-5 rounded-2xl border border-white/5 bg-white/[0.02]">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className={`w-9 h-9 rounded-lg ${c.clr} flex items-center justify-center`}>{c.icon}</div>
                                        <span className="font-medium text-white text-sm">{c.label}</span>
                                    </div>
                                    <p className="text-sm text-slate-400 pl-12">{c.value}</p>
                                </motion.div>
                            ))}
                        </div>
                        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
                            className="md:col-span-2 rounded-2xl overflow-hidden border border-white/5 min-h-[350px]">
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3667.8619067502077!2d89.21480017454482!3d23.1752396606152!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39ff106f87e455cf%3A0xac9eebe9764122a2!2sJashore%20Polytechnic%20Institute!5e0!3m2!1sen!2sbd!4v1772236815548!5m2!1sen!2sbd"
                                width="100%" height="100%"
                                style={{ border: 0, minHeight: '350px', filter: 'invert(0.9) hue-rotate(180deg) brightness(0.8) contrast(1.2)' }}
                                allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                                title="Jashore Polytechnic Institute Location"
                            />
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ══════ Footer ══════ */}
            <footer className="border-t border-white/5 py-10">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-8">
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
                                    <GraduationCap size={18} className="text-white" />
                                </div>
                                <span className="font-bold text-white">JPI Smart Campus</span>
                            </div>
                            <p className="text-xs text-slate-500 leading-relaxed">Jashore Polytechnic Institute — Empowering students through technology and innovation since 1963.</p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-white text-sm mb-3">Quick Links</h4>
                            <div className="space-y-2 text-sm text-slate-500">
                                <a href="#departments" className="block hover:text-slate-300 transition-colors">Departments</a>
                                <a href="#features" className="block hover:text-slate-300 transition-colors">Features</a>
                                <a href="#about" className="block hover:text-slate-300 transition-colors">About Us</a>
                                <a href="#contact" className="block hover:text-slate-300 transition-colors">Contact</a>
                            </div>
                        </div>
                        <div>
                            <h4 className="font-semibold text-white text-sm mb-3">Departments</h4>
                            <div className="space-y-2 text-sm text-slate-500">
                                <p>Computer Science & Technology</p>
                                <p>Electrical Technology</p>
                                <p>Civil Technology</p>
                                <p>Electronics Technology</p>
                            </div>
                        </div>
                        <div>
                            <h4 className="font-semibold text-white text-sm mb-3">More Departments</h4>
                            <div className="space-y-2 text-sm text-slate-500">
                                <p>Telecommunication Technology</p>
                                <p>Power Technology</p>
                                <p>Mechanical Technology</p>
                            </div>
                        </div>
                    </div>
                    <div className="border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <p className="text-xs text-slate-600">Smart Campus Management System © {new Date().getFullYear()} Jashore Polytechnic Institute</p>
                        <p className="text-xs text-slate-600">Built with ❤️ for JPI</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Landing;
