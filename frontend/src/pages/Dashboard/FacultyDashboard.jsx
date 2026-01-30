import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, FileText, PieChart, Users, ArrowRight, Settings, BarChart3, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const FacultyDashboard = () => {
    const { user } = useAuth();
    const [exams, setExams] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchExams = async () => {
            if (!user?.id) return;
            try {
                const token = sessionStorage.getItem('authToken');
                const res = await fetch(`http://localhost:5000/api/exams/faculty/${user.id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();
                setExams(data);
            } catch (err) { console.error(err); }
            finally { setIsLoading(false); }
        };
        fetchExams();
    }, [user?.id]);

    return (
        <div className="container">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div>
                        <h1>Faculty Command Centre</h1>
                        <p>Manage real-time exams and monitor peer evaluation progress.</p>
                    </div>
                    <Link to="/faculty/create-exam" className="btn btn-primary">
                        <Plus size={18} /> Create New Exam
                    </Link>
                </header>

                <div className="dashboard-grid">
                    <div className="glass stat-card">
                        <Users style={{ color: 'var(--primary)' }} />
                        <span className="stat-value">{exams.length}</span>
                        <p>Exams Created</p>
                    </div>
                    <div className="glass stat-card">
                        <BarChart3 style={{ color: 'var(--accent)' }} />
                        <span className="stat-value">LIVE</span>
                        <p>Sync Status</p>
                    </div>
                    <div className="glass stat-card">
                        <Lock style={{ color: 'var(--success)' }} />
                        <span className="stat-value">SECURE</span>
                        <p>Encryption</p>
                    </div>
                </div>

                <div style={{ marginTop: '3rem' }}>
                    <h2>Managed Exams</h2>
                    <div className="glass" style={{ marginTop: '1.5rem', overflow: 'hidden' }}>
                        {isLoading ? <p style={{ padding: '2rem' }}>Loading Exams...</p> : (
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border)' }}>
                                        <th style={{ padding: '1.25rem' }}>Exam Title</th>
                                        <th style={{ padding: '1.25rem' }}>Subject</th>
                                        <th style={{ padding: '1.25rem' }}>Status</th>
                                        <th style={{ padding: '1.25rem' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {exams.map(exam => (
                                        <tr key={exam._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                            <td style={{ padding: '1.25rem' }}>{exam.title}</td>
                                            <td style={{ padding: '1.25rem' }}>{exam.subject}</td>
                                            <td style={{ padding: '1.25rem' }}>
                                                <span className="badge badge-student">{exam.status}</span>
                                            </td>
                                            <td style={{ padding: '1.25rem' }}>
                                                <Link to={`/faculty/results/${exam._id}`} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>
                                                    Results
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                    {exams.length === 0 && (
                                        <tr><td colSpan="4" style={{ padding: '2rem', textAlign: 'center' }}>No exams created yet.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default FacultyDashboard;
