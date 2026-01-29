import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Star, Send, AlertCircle, FileText } from 'lucide-react';
import { deanonymizeId, securePayload } from '../../utils/security';

const PeerEvaluation = () => {
    const { evalId } = useParams();
    const navigate = useNavigate();
    const rawId = deanonymizeId(evalId);
    const [grade, setGrade] = useState('');
    const [feedback, setFeedback] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();

        // SECURITY: Evaluation includes nonce and timestamp.
        const payload = securePayload({
            evaluationId: rawId,
            grade,
            feedback
        });

        console.log("Submitting Evaluation:", payload);
        alert("Evaluation submitted. Thank you for your anonymous contribution.");
        navigate('/student/dashboard');
    };

    return (
        <div className="container" style={{ maxWidth: '1000px' }}>
            <header style={{ marginBottom: '2rem' }}>
                <h1>Peer Evaluation</h1>
                <p>You are evaluating submission <span style={{ color: 'var(--accent)', fontWeight: 600 }}>#{evalId}</span></p>
            </header>

            <div className="dashboard-grid" style={{ gridTemplateColumns: '1.5fr 1fr', alignItems: 'start' }}>
                {/* Answer Content */}
                <div className="glass" style={{ padding: '2rem' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                        <FileText /> Peer Submission
                    </h3>
                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '8px', minHeight: '300px', lineHeight: '1.8' }}>
                        <p style={{ color: 'var(--text)' }}>
                            "RSA (Rivest-Shamir-Adleman) is a public-key cryptosystem. To create a digital signature:
                            1. The sender creates a hash of the message.
                            2. The sender encrypts the hash using their private key.
                            3. The resulting ciphertext is the digital signature.

                            Verification:
                            The receiver decrypts the signature using the sender's public key to get the original hash... [truncated]"
                        </p>
                    </div>
                </div>

                {/* Rubric & Grading */}
                <div className="glass" style={{ padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>Grading Schema</h3>

                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label>Grade (0-100)</label>
                            <input
                                type="number"
                                className="input-field"
                                placeholder="Enter score"
                                value={grade}
                                onChange={(e) => setGrade(e.target.value)}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label>Constructive Feedback</label>
                            <textarea
                                className="input-field"
                                style={{ height: '150px' }}
                                placeholder="Provide details on how to improve..."
                                value={feedback}
                                onChange={(e) => setFeedback(e.target.value)}
                                required
                            ></textarea>
                        </div>

                        <div className="glass" style={{ padding: '1rem', marginBottom: '1.5rem', borderColor: 'var(--accent)', background: 'rgba(139, 92, 246, 0.1)' }}>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                <Shield size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                                Your identity is hidden from the peer. Your evaluation will be aggregated by the faculty.
                            </p>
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
