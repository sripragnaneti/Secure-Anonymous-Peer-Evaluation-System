import React from 'react';
import { motion } from 'framer-motion';
import { Plus, FileText, PieChart, Users, ArrowRight, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

const FacultyDashboard = () => {
    const currentExams = [
        { id: '1', title: 'Network Security - Lab', students: 45, evaluated: 38, status: 'In Evaluation' },
        { id: '2', title: 'Theoretical Computer Science', students: 120, evaluated: 120, status: 'Graded' },
    ];

    return (
        <div className="container">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div>
                        <h1>Faculty Dashboard</h1>
                        <p>Manage exams and review anonymized peer evaluations.</p>
                    </div>
                    <Link to="/faculty/create-exam" className="btn btn-primary">
                        <Plus size={18} /> Create New Exam
                    </Link>
                </header>

                <div className="dashboard-grid">
                    <div className="glass stat-card">
                        <Users style={{ color: 'var(--primary)' }} />
                        <span className="stat-value">165</span>
                        <p>Total Students</p>
                    </div>
                    <div className="glass stat-card">
                        <FileText style={{ color: 'var(--accent)' }} />
                        <span className="stat-value">12</span>
                        <p>Active Exams</p>
                    </div>
                    <div className="glass stat-card">
                        <PieChart style={{ color: 'var(--success)' }} />
                        <span className="stat-value">92%</span>
                        <p>Evaluation Progress</p>
                    </div>
                </div>

                <div style={{ marginTop: '3rem' }}>
                    <h2 style={{ marginBottom: '1.5rem' }}>Managed Exams</h2>
                    <div className="glass" style={{ overflow: 'hidden' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border)' }}>
                                    <th style={{ padding: '1rem' }}>Exam Title</th>
                                    <th style={{ padding: '1rem' }}>Participants</th>
                                    <th style={{ padding: '1rem' }}>Progress</th>
                                    <th style={{ padding: '1rem' }}>Status</th>
                                    <th style={{ padding: '1rem' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentExams.map(exam => (
                                    <tr key={exam.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                        <td style={{ padding: '1rem', fontWeight: 500 }}>{exam.title}</td>
                                        <td style={{ padding: '1rem' }}>{exam.students}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ width: '100px', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                                                <div style={{ width: `${(exam.evaluated / exam.students) * 100}%`, height: '100%', background: 'var(--primary)' }}></div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span className="badge badge-student" style={{ background: exam.status === 'Graded' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(99, 102, 241, 0.2)', color: exam.status === 'Graded' ? '#10b981' : '#818cf8' }}>
                                                {exam.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <Link to={`/faculty/results/${exam.id}`} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                                                View Results <ArrowRight size={14} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default FacultyDashboard;
