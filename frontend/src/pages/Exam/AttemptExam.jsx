import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Save, Send, AlertTriangle } from 'lucide-react';
import { deanonymizeId, securePayload } from '../../utils/security';

const AttemptExam = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    const rawId = deanonymizeId(examId);
    const [answers, setAnswers] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!answers.trim()) return;

        // SECURITY: Prepare payload with nonce and timestamp for integrity.
        const payload = securePayload({
            examId: rawId,
            content: answers,
        });

        console.log("Submitting Secure Payload:", payload);
        alert("Exam submitted successfully and anonymized for peer review.");
        navigate('/student/dashboard');
    };

    return (
        <div className="container" style={{ maxWidth: '900px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1>Exam Session</h1>
                    <p>Anonymized Session ID: <code style={{ color: 'var(--primary)' }}>{examId}</code></p>
                </div>
                <div className="glass" style={{ padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderColor: 'var(--warning)' }}>
                    <Clock size={20} className="text-warning" />
                    <span style={{ fontWeight: 700, fontSize: '1.25rem' }}>59:42</span>
                </div>
            </div>

            <div className="glass" style={{ padding: '1rem', marginBottom: '2rem', background: 'rgba(245, 158, 11, 0.1)', borderColor: 'rgba(245, 158, 11, 0.3)' }}>
                <p style={{ color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                    <AlertTriangle size={16} /> SECURITY NOTICE: Do not include your name or PII in the answer field. This exam is peer-evaluated anonymously.
                </p>
            </div>

            <div className="exam-paper">
                <h2 style={{ color: '#0f172a', marginBottom: '2rem' }}>CS402: Cryptography & Network Security</h2>

                <div style={{ marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Question 1: Digital Signatures (10 Marks)</h3>
                    <p>Explain the process of creating and verifying a digital signature using RSA. How does it ensure non-repudiation?</p>
                </div>

                <textarea
                    className="input-field"
                    style={{
                        height: '400px',
                        background: '#f8fafc',
                        color: '#1e293b',
                        border: '1px solid #e2e8f0',
                        resize: 'none',
                        fontSize: '1.1rem',
                        lineHeight: '1.6',
                        padding: '1.5rem'
                    }}
                    placeholder="Type your answer here..."
                    value={answers}
                    onChange={(e) => setAnswers(e.target.value)}
                ></textarea>

                <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                    <button className="btn btn-secondary"><Save size={18} /> Save Draft</button>
                    <button onClick={handleSubmit} className="btn btn-primary"><Send size={18} /> Submit Exam</button>
                </div>
            </div>
        </div>
    );
};

export default AttemptExam;
