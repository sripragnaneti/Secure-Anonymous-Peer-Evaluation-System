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
                const token = sessionStorage.getItem('authToken');
                const headers = { 'Authorization': `Bearer ${token}` };

                const res = await fetch(`http://localhost:5000/api/submissions/peer/${user.id}`, { headers });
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
            const token = sessionStorage.getItem('authToken');
            const res = await fetch('http://localhost:5000/api/evaluations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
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
                <div className="glass" style={{ padding: '2rem', position: 'relative' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                            <FileText /> Peer Submission
                        </h3>
                        <button
                            onClick={(e) => {
                                const target = document.getElementById('crypto-audit-panel');
                                target.style.display = target.style.display === 'none' ? 'block' : 'none';
                            }}
                            className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem', background: 'var(--accent)', color: '#000', border: 'none', fontWeight: 800 }}>
                            AUDIT CRYPTO
                        </button>
                    </div>

                    <div id="crypto-audit-panel" style={{ display: 'none', position: 'absolute', top: '15%', left: '10%', right: '10%', zIndex: 100, background: '#080c14', padding: '2rem', border: '2px solid var(--accent)', borderRadius: '12px', boxShadow: '0 30px 60px rgba(0,0,0,0.8)' }}>
                        <div style={{ fontSize: '0.9rem', color: 'var(--accent)', marginBottom: '1rem', fontWeight: 800, textAlign: 'center' }}>🛡️ SECURITY VERIFICATION: AES-256-CBC</div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ color: 'var(--warning)', fontSize: '0.7rem', fontWeight: 800, marginBottom: '0.5rem' }}>CIPHERTEXT (STORED IN DATABASE):</div>
                            <div style={{ background: 'rgba(0,0,0,0.5)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.7rem', fontFamily: 'monospace', wordBreak: 'break-all', maxHeight: '150px', overflowY: 'auto', color: 'rgba(255,255,255,0.7)' }}>
                                {submission._cryptoProof?.ciphertext || 'ENCRYPTED_DATA_MISSING'}
                            </div>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ color: 'var(--success)', fontSize: '0.7rem', fontWeight: 800, marginBottom: '0.5rem' }}>PLAINTEXT (DECRYPTED FOR REVIEW):</div>
                            <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--success)', fontSize: '0.75rem', color: 'var(--success)', whiteSpace: 'pre-wrap' }}>
                                {submission.content}
                            </div>
                        </div>

                        <button
                            onClick={() => document.getElementById('crypto-audit-panel').style.display = 'none'}
                            className="btn btn-primary" style={{ width: '100%', fontWeight: 800 }}>
                            VALIDATE & CLOSE
                        </button>
                    </div>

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
