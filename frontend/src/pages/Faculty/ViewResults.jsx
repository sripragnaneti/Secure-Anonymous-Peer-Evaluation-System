import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, Hash } from 'lucide-react';

const ViewResults = () => {
    const { examId } = useParams();
    const navigate = useNavigate();

    // Mock aggregated results
    const results = [
        { hashId: 'STU-x8B2', medianGrade: 85, evaluatorCount: 3, variance: 'Low' },
        { hashId: 'STU-a7C4', medianGrade: 72, evaluatorCount: 3, variance: 'High' },
        { hashId: 'STU-r9D1', medianGrade: 91, evaluatorCount: 3, variance: 'Low' },
    ];

    return (
        <div className="container">
            <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ marginBottom: '2rem', border: 'none' }}>
                <ArrowLeft size={18} /> Back
            </button>

            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <div>
                    <h1>Aggregated Results</h1>
                    <p>Exam ID: {examId} | <span style={{ color: 'var(--success)' }}>Status: Finalized</span></p>
                </div>
                <button className="btn btn-primary"><Download size={18} /> Export CSV</button>
            </header>

            <div className="glass" style={{ padding: '1rem', marginBottom: '2.5rem', borderColor: 'var(--primary)', background: 'rgba(99, 102, 241, 0.05)' }}>
                <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                    <Hash size={16} /> SECURITY COMPLIANCE: Deanonymization is disabled for faculty as per privacy protocol SP-800.
                </p>
            </div>

            <div className="glass" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '1.25rem' }}>Anonymous Student ID</th>
                            <th style={{ padding: '1.25rem' }}>Aggregated Grade (Median)</th>
                            <th style={{ padding: '1.25rem' }}>Peer Evaluators</th>
                            <th style={{ padding: '1.25rem' }}>Variance / Alert</th>
                        </tr>
                    </thead>
                    <tbody>
                        {results.map(row => (
                            <tr key={row.hashId} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '1.25rem', fontFamily: 'monospace', color: 'var(--primary)' }}>{row.hashId}</td>
                                <td style={{ padding: '1.25rem', fontWeight: 700, fontSize: '1.1rem' }}>{row.medianGrade} / 100</td>
                                <td style={{ padding: '1.25rem' }}>{row.evaluatorCount}</td>
                                <td style={{ padding: '1.25rem' }}>
                                    <span style={{ color: row.variance === 'High' ? 'var(--error)' : 'var(--success)' }}>
                                        {row.variance}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ViewResults;
