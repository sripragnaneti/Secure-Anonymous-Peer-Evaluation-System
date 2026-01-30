import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, BookOpen, Send, CheckCircle, ArrowRight, Shield, Star, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [exams, setExams] = useState([]);
    const [evaluations, setEvaluations] = useState([]);
    const [results, setResults] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [eRes, vRes, rRes] = await Promise.all([
                    fetch('http://localhost:5000/api/exams/student'),
                    fetch(`http://localhost:5000/api/submissions/peer/${user.id}`),
                    fetch(`http://localhost:5000/api/results/student/${user.id}`)
                ]);
                setExams(await eRes.json());
                setEvaluations(await vRes.json());
                setResults(await rRes.json());
            } catch (err) { console.error(err); }
            finally { setIsLoading(false); }
        };
        fetchData();
    }, [user.id]);

    return (
        <div className="container">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <header style={{ marginBottom: '2rem' }}>
                    <h1>Welcome, {user?.name}</h1>
                    <p>Your portal for secure, anonymous examinations and peer review.</p>
                </header>

                <div className="dashboard-grid">
                    <section>
                        <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <BookOpen size={24} /> Available Exams
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {exams.length > 0 ? exams.map(exam => (
                                <div key={exam._id} className="glass" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{exam.title}</h3>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                            Subject: {exam.subject} • Duration: {exam.duration}m
                                        </div>
                                    </div>
                                    <Link to={`/student/attempt/${exam._id}`} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                                        Start <ArrowRight size={16} />
                                    </Link>
                                </div>
                            )) : <p>No active exams available.</p>}
                        </div>

                        <h2 style={{ marginTop: '3rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Shield size={24} /> Peer Reviews Assigned
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {evaluations.length > 0 ? evaluations.map(sub => (
                                <div key={sub._id} className="glass" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: '4px solid var(--accent)' }}>
                                    <div>
                                        <span className="badge badge-student" style={{ marginBottom: '0.5rem' }}>{sub.hashId}</span>
                                        <p style={{ fontSize: '0.875rem' }}>Review the anonymized answer script for this peer.</p>
                                    </div>
                                    <Link to={`/student/evaluate/${sub._id}`} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>
                                        Corrections <Star size={14} />
                                    </Link>
                                </div>
                            )) : <p>No peer reviews assigned to you yet.</p>}
                        </div>
                    </section>

                    <section className="glass" style={{ padding: '1.5rem', height: 'fit-content' }}>
                        <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <CheckCircle size={24} /> Your Results
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {results.length > 0 ? results.map((res, i) => (
                                <div key={i} className="glass" style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <span style={{ fontWeight: 600 }}>{res.examTitle}</span>
                                        <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{res.score}/100</span>
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        Feedback: {res.feedback[0] || "No feedback yet"}
                                    </div>
                                </div>
                            )) : <p>No results published yet.</p>}
                        </div>
                    </section>
                </div>
            </motion.div>
        </div>
    );
};

export default StudentDashboard;
