import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, User, Mail, Star } from 'lucide-react';

/**
 * FACULTY VIEW: EXAM RESULTS
 * - Shows real student identities (Name/Email) as per user request.
 * - Displays aggregated scores from peer evaluations.
 */
const ViewResults = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    const [results, setResults] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const token = sessionStorage.getItem('authToken');
                const res = await fetch(`http://localhost:5000/api/exams/${examId}/results`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();
                setResults(data);
            } catch (err) {
                console.error("Failed to fetch results", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchResults();
    }, [examId]);

    const exportToCSV = () => {
        const headers = ["Student Name", "Student ID", "Email", "Hash ID", "Score", "Evaluations"];
        const rows = results.map(r => [r.studentName, r.studentID, r.studentEmail, r.hashId, r.score, r.reviews]);

        let csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `results_exam_${examId}.csv`);
        document.body.appendChild(link);
        link.click();
    };

    if (isLoading) return <div className="full-center">Analyzing peer evaluation data...</div>;

    return (
        <div className="container">
            <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ marginBottom: '2rem', border: 'none' }}>
                <ArrowLeft size={18} /> Back to Command Centre
            </button>

            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <div>
                    <h1>Exam Performance Report</h1>
                    <p>Transparent Faculty View: Identified Student Submissions & Aggregated Grades.</p>
                </div>
                {results.length > 0 && (
                    <button onClick={exportToCSV} className="btn btn-primary">
                        <Download size={18} /> Export Results
                    </button>
                )}
            </header>

            <div className="glass" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '1.25rem' }}>Student Details</th>
                            <th style={{ padding: '1.25rem' }}>Anonymous ID</th>
                            <th style={{ padding: '1.25rem' }}>Peer Grade (Avg)</th>
                            <th style={{ padding: '1.25rem' }}>Evaluations</th>
                            <th style={{ padding: '1.25rem' }}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {results.map((row, index) => (
                            <React.Fragment key={index}>
                                <tr style={{ borderBottom: '1px solid var(--border)', transition: '0.2s' }} className="hover-scale">
                                    <td style={{ padding: '1.25rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '50%' }}>
                                                <User size={16} style={{ color: 'var(--primary)' }} />
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 600 }}>{row.studentName}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 500 }}>ID: {row.studentID}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                    <Mail size={12} /> {row.studentEmail}
                                                </div>
                                                {/* Added new elements here */}
                                                <span style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px', marginTop: '0.5rem' }}>
                                                    <Shield size={12} /> SECURE AES-256 (DEC)
                                                </span>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1.25rem', fontFamily: 'monospace', fontSize: '0.85rem' }}>
                                        {row.hashId}
                                    </td>
                                    <td style={{ padding: '1.25rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <span style={{ fontWeight: 700, fontSize: '1.1rem', color: row.score === 'Pending' ? 'var(--text-muted)' : 'var(--success)' }}>
                                                {row.score}
                                            </span>
                                            {row.score !== 'Pending' && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/ 100</span>}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1.25rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                            <Star size={14} style={{ color: 'var(--accent)' }} /> {row.reviews}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1.25rem' }}>
                                        {/* Replaced existing button with new audit button */}
                                        {row.rawCiphertext && row.submissionContent && (
                                            <button
                                                onClick={() => {
                                                    document.getElementById(`faculty-audit-${index}`).style.display = 'flex';
                                                }}
                                                className="btn btn-secondary" style={{ fontSize: '0.65rem', padding: '0.3rem 0.6rem', background: 'var(--accent)', color: '#000', border: 'none', fontWeight: 800 }}>
                                                AUDIT CRYPTO
                                            </button>
                                        )}

                                        {/* GLOBAL OVERLAY MODAL FOR FACULTY AUDIT */}
                                        <div id={`faculty-audit-${index}`} style={{ display: 'none', position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 10000, alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(10px)', padding: '2rem' }}>
                                            <div className="glass" style={{ width: '100%', maxWidth: '900px', padding: '2.5rem', border: '2px solid var(--accent)', boxShadow: '0 0 100px rgba(16, 185, 129, 0.2)' }}>
                                                <div style={{ fontSize: '1.25rem', color: 'var(--accent)', marginBottom: '2rem', fontWeight: 800, textAlign: 'center', letterSpacing: '2px' }}>🛡️ FACULTY SECURITY AUDIT: AES-256-CBC</div>

                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                                                    <div>
                                                        <div style={{ color: 'var(--warning)', fontSize: '0.75rem', fontWeight: 800, marginBottom: '0.75rem' }}>DATABASE STORAGE (ENCRYPTED):</div>
                                                        <div style={{ background: '#080c14', padding: '1.25rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.7rem', fontFamily: 'monospace', wordBreak: 'break-all', maxHeight: '300px', overflowY: 'auto', color: 'rgba(255,255,255,0.6)' }}>
                                                            {row.rawCiphertext}
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div style={{ color: 'var(--success)', fontSize: '0.75rem', fontWeight: 800, marginBottom: '0.75rem' }}>RECOVERED PLAINTEXT:</div>
                                                        <div style={{ background: 'rgba(16, 185, 129, 0.05)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--success)', fontSize: '0.85rem', color: 'var(--success)', whiteSpace: 'pre-wrap', maxHeight: '300px', overflowY: 'auto' }}>
                                                            {row.submissionContent}
                                                        </div>
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={() => {
                                                        document.getElementById(`faculty-audit-${index}`).style.display = 'none';
                                                    }}
                                                    className="btn btn-primary" style={{ width: '100%', fontWeight: 800, padding: '1rem', fontSize: '1rem' }}>
                                                    CLOSE SECURITY AUDIT
                                                </button>
                                            </div>
                                        </div>
                                    </td>
                                </tr>

                            </React.Fragment>
                        ))}
                        {results.length === 0 && (
                            <tr>
                                <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                    No submissions found for this exam.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ViewResults;
