import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Save, Send, AlertTriangle, FileText, Download } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AttemptExam = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    const { user, loading: authLoading } = useAuth();
    const [exam, setExam] = useState(null);
    const [answers, setAnswers] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchExam = async () => {
            try {
                const res = await fetch(`http://localhost:5000/api/exams/${examId}`);
                const data = await res.json();
                setExam(data);
            } catch (err) { console.error(err); }
            finally { setIsLoading(false); }
        };
        fetchExam();
    }, [examId]);

    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!answers.trim()) return;
        setIsSubmitting(true);

        try {
            const token = sessionStorage.getItem('authToken');
            const submissionData = {
                examId,
                studentId: user?.id,
                content: answers
            };
            console.log("Submitting exam data:", submissionData);

            const res = await fetch('http://localhost:5000/api/submissions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(submissionData)
            });
            const result = await res.json();

            if (res.ok) {
                alert("Exam submitted successfully and anonymized for peer review.");
                navigate('/student/dashboard');
            } else {
                alert(`Submission failed: ${result.error || 'Server error'}`);
            }
        } catch (err) {
            console.error("Submission error:", err);
            alert("Submission failed. Please check your connection.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (authLoading || isLoading) return <div className="full-center">Loading Secure Exam session...</div>;
    if (!user) return <div className="full-center">Unauthorized. Please login again.</div>;

    return (
        <div className="container" style={{ maxWidth: '900px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1>{exam?.title}</h1>
                    <p>Subject: <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{exam?.subject}</span></p>
                </div>
                <div className="glass" style={{ padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderColor: 'var(--warning)' }}>
                    <Clock size={20} className="text-warning" />
                    <span style={{ fontWeight: 700, fontSize: '1.25rem' }}>{exam?.duration}:00</span>
                </div>
            </div>

            <div className="glass" style={{ padding: '1.5rem', marginBottom: '2rem', background: 'rgba(245, 158, 11, 0.1)', borderColor: 'rgba(245, 158, 11, 0.3)' }}>
                <p style={{ color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                    <AlertTriangle size={16} /> SECURITY NOTICE: This is a double-blind peer-evaluated exam. Do NOT mention your name or PII in the answer field.
                </p>
                {exam?.questionPaper && (
                    <a
                        href={`http://localhost:5000/${exam.questionPaper}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-secondary"
                        style={{ display: 'inline-flex', gap: '0.5rem', fontSize: '0.85rem' }}
                    >
                        <Download size={14} /> Download/View Question Paper
                    </a>
                )}
            </div>

            <div className="exam-paper">
                <textarea
                    className="input-field"
                    style={{ height: '400px', background: '#f8fafc', color: '#1e293b', padding: '1.5rem', resize: 'none' }}
                    placeholder="Type your answer here based on the downloaded question paper..."
                    value={answers}
                    onChange={(e) => setAnswers(e.target.value)}
                ></textarea>

                <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                    <button onClick={handleSubmit} disabled={isSubmitting} className="btn btn-primary">
                        {isSubmitting ? 'Encrypting & Sending...' : <><Send size={18} /> Submit Exam</>}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AttemptExam;
