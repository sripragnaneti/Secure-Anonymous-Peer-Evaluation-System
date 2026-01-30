import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Star, Send, AlertCircle, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const PeerEvaluation = () => {
    const { evalId } = useParams(); // submissionId
    const navigate = useNavigate();
    const { user } = useAuth();
    const [submission, setSubmission] = useState(null);
    const [grade, setGrade] = useState('');
    const [feedback, setFeedback] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchSubmission = async () => {
            try {
                // In a real flow, we'd have a specific endpoint for one sub, 
                // but we can reuse a filtered fetch or assume evalId is subId
                const res = await fetch(`http://localhost:5000/api/submissions/peer/${user.id}`);
                const data = await res.json();
                const target = data.find(s => s._id === evalId);
                setSubmission(target);
            } catch (err) { console.error(err); }
            finally { setIsLoading(false); }
        };
        fetchSubmission();
    }, [evalId, user.id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/evaluations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    submissionId: evalId,
                    evaluatorId: user.id,
                    grade,
                    feedback
                })
            });
            if (res.ok) {
                alert("Evaluation submitted. Thank you for your anonymous contribution.");
                navigate('/student/dashboard');
            }
        } catch (err) { alert("Evaluation failed"); }
    };

    if (isLoading) return <div className="full-center">Loading Peer Script...</div>;
    if (!submission) return <div className="full-center">Submission not found or already evaluated.</div>;

    return (
        <div className="container" style={{ maxWidth: '1000px' }}>
            <header style={{ marginBottom: '2rem' }}>
                <h1>Peer Evaluation</h1>
                <p>Anonymized Script ID: <span style={{ color: 'var(--accent)', fontWeight: 600 }}>#{submission.hashId}</span></p>
            </header>

            <div className="dashboard-grid" style={{ gridTemplateColumns: '1.5fr 1fr', alignItems: 'start' }}>
                <div className="glass" style={{ padding: '2rem' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                        <FileText /> Peer Submission
                    </h3>
                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '8px', minHeight: '300px', whiteSpace: 'pre-wrap' }}>
                        {submission.content}
                    </div>
                </div>

                <div className="glass" style={{ padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>Grading Rubric</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label>Grade (0-100)</label>
                            <input type="number" className="input-field" placeholder="Score" required
                                value={grade} onChange={(e) => setGrade(e.target.value)} />
                        </div>
                        <div className="input-group">
                            <label>Feedback</label>
                            <textarea className="input-field" style={{ height: '150px' }} placeholder="Constructive criticism..." required
                                value={feedback} onChange={(e) => setFeedback(e.target.value)}></textarea>
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                            <Send size={18} /> Submit Evaluation
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PeerEvaluation;
