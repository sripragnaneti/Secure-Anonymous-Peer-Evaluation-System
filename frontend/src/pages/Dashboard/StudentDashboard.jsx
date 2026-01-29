import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Users, CheckCircle, ArrowRight, ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';
import { anonymizeId } from '../../utils/security';

const StudentDashboard = () => {
    const activeExams = [
        { id: '101', title: 'Cryptography & Network Security', date: '2026-02-01', status: 'Upcoming' },
        { id: '102', title: 'Data Structures', date: '2026-01-30', status: 'Available' },
    ];

    const pendingEvaluations = [
        { id: 'p1', examTitle: 'Database Systems', peerRef: 'Peer-X792' },
        { id: 'p2', examTitle: 'Cloud Computing', peerRef: 'Peer-L441' },
    ];

    return (
        <div className="container">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <header style={{ marginBottom: '2rem' }}>
                    <h1>Student Dashboard</h1>
                    <p>Welcome back! You have 1 exam available today.</p>
                </header>

                <div className="dashboard-grid">
                    {/* Stats */}
                    <div className="glass stat-card">
                        <BookOpen className="text-primary" />
                        <span className="stat-value">4</span>
                        <p>Courses Enrolled</p>
                    </div>
                    <div className="glass stat-card">
                        <CheckCircle style={{ color: 'var(--success)' }} />
                        <span className="stat-value">12</span>
                        <p>Exams Completed</p>
                    </div>
                    <div className="glass stat-card">
                        <Users style={{ color: 'var(--accent)' }} />
                        <span className="stat-value">8</span>
                        <p>Peer Reviews Done</p>
                    </div>
                </div>

                <div className="dashboard-grid" style={{ marginTop: '3rem', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))' }}>
                    {/* Active Exams */}
                    <div className="glass" style={{ padding: '1.5rem' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                            <ClipboardList /> Active Exams
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {activeExams.map(exam => (
                                <div key={exam.id} className="glass-card" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--border)', borderRadius: '8px' }}>
                                    <div>
                                        <div style={{ fontWeight: 600 }}>{exam.title}</div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{exam.date}</div>
                                    </div>
                                    <Link
                                        to={`/student/attempt/${anonymizeId(exam.id)}`}
                                        className={`btn ${exam.status === 'Available' ? 'btn-primary' : 'btn-secondary'}`}
                                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                                    >
                                        {exam.status === 'Available' ? 'Start Exam' : 'Not Started'}
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Peer Evaluations */}
                    <div className="glass" style={{ padding: '1.5rem' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                            <Users /> Peer Evaluations
                        </h3>
                        <p style={{ marginBottom: '1rem', fontSize: '0.875rem' }}>
                            SECURITY: Peer identities are obfuscated. You are evaluating the content only.
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {pendingEvaluations.map(evalItem => (
                                <div key={evalItem.id} className="glass-card" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--border)', borderRadius: '8px' }}>
                                    <div>
                                        <div style={{ fontWeight: 600 }}>{evalItem.examTitle}</div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--accent)' }}>ID: {evalItem.peerRef}</div>
                                    </div>
                                    <Link
                                        to={`/student/evaluate/${anonymizeId(evalItem.id)}`}
                                        className="btn btn-secondary"
                                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                                    >
                                        Evaluate <ArrowRight size={14} />
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default StudentDashboard;
