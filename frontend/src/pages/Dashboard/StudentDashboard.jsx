import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, BookOpen, Send, CheckCircle, ArrowRight, Shield, Star, AlertCircle, FileText, Download } from 'lucide-react';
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
            if (!user?.id) return;
            try {
                const token = sessionStorage.getItem('authToken');
                const headers = { 'Authorization': `Bearer ${token}` };

                const [eRes, vRes, rRes] = await Promise.all([
                    fetch('http://localhost:5000/api/exams/student', { headers }),
                    fetch(`http://localhost:5000/api/submissions/peer/${user.id}`, { headers }),
                    fetch(`http://localhost:5000/api/results/student/${user.id}`, { headers })
                ]);

                if (eRes.ok) setExams(await eRes.json());
                if (vRes.ok) setEvaluations(await vRes.json());
                if (rRes.ok) {
                    const data = await rRes.json();
                    // For the demo, we include a 'demonstration' field with the encrypted data
                    setResults(data);
                }
            } catch (err) { console.error(err); }
            finally { setIsLoading(false); }
        };
        fetchData();
    }, [user?.id]);

    const exportToCSV = () => {
        const headers = ["Exam Title", "Score", "Evaluator ID", "Feedback"];
        const rows = results.map(r => [
            r.examTitle,
            r.score,
            r.anonymizedEvaluator || "N/A",
            r.feedback && r.feedback.length > 0 ? r.feedback[0].replace(/,/g, ";") : "No feedback"
        ]);

        let csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `my_grades_${user.name.replace(/\s+/g, '_')}.csv`);
        document.body.appendChild(link);
        link.click();
    };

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
                            <Shield size={24} style={{ color: 'var(--accent)' }} /> Anonymous Peer Correction
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {evaluations.length > 0 ? evaluations.map(sub => (
                                <div key={sub._id} className="glass card-hover" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: '4px solid var(--accent)' }}>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.5rem' }}>
                                            <span className="badge badge-student">Script #{sub.hashId}</span>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Assigned for Review</span>
                                        </div>
                                        <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>Securely evaluate and provide constructive feedback for this peer's submission.</p>
                                    </div>
                                    <Link to={`/student/evaluate/${sub._id}`} className="btn btn-secondary" style={{ padding: '0.6rem 1.25rem', fontSize: '0.85rem' }}>
                                        Evaluate <Star size={14} style={{ marginLeft: '4px' }} />
                                    </Link>
                                </div>
                            )) : (
                                <div className="glass" style={{ padding: '2rem', textAlign: 'center', opacity: 0.7 }}>
                                    <AlertCircle size={32} style={{ marginBottom: '1rem', color: 'var(--text-muted)' }} />
                                    <p>No peer scripts assigned for correction yet.</p>
                                </div>
                            )}
                        </div>
                    </section>

                    <section className="glass" style={{ padding: '2rem', height: 'fit-content' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <CheckCircle size={24} style={{ color: 'var(--success)' }} /> Your Results
                            </h2>
                            {results.length > 0 && (
                                <button onClick={exportToCSV} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', border: 'none' }}>
                                    <Download size={14} /> Export CSV
                                </button>
                            )}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            {results.length > 0 ? results.map((res, i) => (
                                <div key={i} className="glass card-hover" style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                        <div>
                                            <h4 style={{ margin: 0 }}>{res.examTitle}</h4>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>ID: {res.anonymizedEvaluator || 'N/A'}</span>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <span style={{ color: 'var(--success)', fontWeight: 800, fontSize: '1.5rem' }}>{res.score}</span>
                                            <span style={{ fontSize: '0.75rem', opacity: 0.6 }}>/100</span>
                                        </div>
                                    </div>
                                    <div style={{ padding: '1rem', background: 'rgba(0,0,0,0.1)', borderRadius: '8px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <Shield size={12} /> SECURE AES-256 (DEC)
                                            </span>
                                            {res._cryptoProof?.feedbacks?.length > 0 && (
                                                <button
                                                    onClick={() => {
                                                        document.getElementById(`audit-modal-${i}`).style.display = 'flex';
                                                    }}
                                                    style={{ background: 'var(--accent)', border: 'none', color: '#000', fontSize: '10px', fontWeight: 800, padding: '2px 6px', borderRadius: '4px', cursor: 'pointer' }}>
                                                    AUDIT CRYPTO
                                                </button>
                                            )}

                                            {/* GLOBAL OVERLAY MODAL FOR AUDIT */}
                                            <div id={`audit-modal-${i}`} style={{ display: 'none', position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 9999, alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }}>
                                                <div className="glass" style={{ width: '90%', maxWidth: '600px', padding: '2rem', border: '2px solid var(--accent)', position: 'relative' }}>
                                                    <div style={{ fontSize: '1rem', color: 'var(--accent)', marginBottom: '1.5rem', fontWeight: 800, textAlign: 'center' }}>🔐 CRYPTOGRAPHIC AUDIT LOG</div>

                                                    <div style={{ marginBottom: '1.5rem' }}>
                                                        <div style={{ color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 700, opacity: 0.6, marginBottom: '0.5rem' }}>ALGORITHM: AES-256-CBC</div>
                                                        <div style={{ color: 'var(--warning)', fontSize: '0.7rem', fontWeight: 800, marginBottom: '0.5rem' }}>DATABASE CIPHERTEXT:</div>
                                                        <div style={{ background: '#080c14', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.65rem', fontFamily: 'monospace', wordBreak: 'break-all', maxHeight: '120px', overflowY: 'auto' }}>
                                                            {res._cryptoProof?.feedbacks?.[0]?.ciphertext || 'CIPHERTEXT_NOT_FOUND'}
                                                        </div>
                                                    </div>

                                                    <div style={{ marginBottom: '1.5rem' }}>
                                                        <div style={{ color: 'var(--success)', fontSize: '0.7rem', fontWeight: 800, marginBottom: '0.5rem' }}>DECRYPTED PLAINTEXT:</div>
                                                        <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--success)', fontSize: '0.8rem', color: 'var(--success)', fontWeight: 500 }}>
                                                            {res.feedback?.[0] || 'PLAINTEXT_NOT_FOUND'}
                                                        </div>
                                                    </div>

                                                    <button
                                                        onClick={() => {
                                                            document.getElementById(`audit-modal-${i}`).style.display = 'none';
                                                        }}
                                                        className="btn btn-primary" style={{ width: '100%', fontWeight: 800, padding: '0.75rem' }}>
                                                        CLOSE AUDIT LOG
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text)', margin: 0, fontStyle: 'italic' }}>
                                            "{res.feedback && res.feedback.length > 0 ? res.feedback[0] : 'No feedback available.'}"
                                        </p>
                                    </div>
                                </div>
                            )) : (
                                <div style={{ textAlign: 'center', padding: '3rem 1rem', opacity: 0.5 }}>
                                    <FileText size={40} style={{ marginBottom: '1rem' }} />
                                    <p>No results have been published for your submissions yet.</p>
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </motion.div>
        </div>
    );
};

export default StudentDashboard;
