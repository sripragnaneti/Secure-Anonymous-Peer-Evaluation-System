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
                const res = await fetch(`http://localhost:5000/api/exams/${examId}/results`);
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
                            <tr key={index} style={{ borderBottom: '1px solid var(--border)', transition: '0.2s' }} className="hover-scale">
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
                                    <span className={`badge ${row.reviews >= 3 ? 'badge-admin' : 'badge-student'}`}>
                                        {row.reviews >= 3 ? 'Finalized' : 'In Progress'}
                                    </span>
                                </td>
                            </tr>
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
