import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, Plus, FileText, CheckCircle, ArrowLeft } from 'lucide-react';

const CreateExam = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);

    return (
        <div className="container" style={{ maxWidth: '800px' }}>
            <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ marginBottom: '2rem', border: 'none' }}>
                <ArrowLeft size={18} /> Back to Dashboard
            </button>

            <header style={{ marginBottom: '3rem' }}>
                <h1>Create Secure Exam</h1>
                <p>Set up parameters and upload rubrics for peer evaluation.</p>
            </header>

            {/* Progress Stepper */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '3rem' }}>
                {[1, 2, 3].map(i => (
                    <div key={i} style={{ flex: 1, height: '4px', background: step >= i ? 'var(--primary)' : 'rgba(255,255,255,0.1)', borderRadius: '2px' }}></div>
                ))}
            </div>

            <div className="glass" style={{ padding: '2.5rem' }}>
                {step === 1 && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>General Information</h2>
                        <div className="input-group">
                            <label>Exam Title</label>
                            <input type="text" className="input-field" placeholder="e.g. Midterm 1: Network Security" />
                        </div>
                        <div className="input-group">
                            <label>Exam Date & Time</label>
                            <input type="datetime-local" className="input-field" />
                        </div>
                        <div className="input-group">
                            <label>Duration (Minutes)</label>
                            <input type="number" className="input-field" placeholder="60" />
                        </div>
                        <button onClick={() => setStep(2)} className="btn btn-primary" style={{ width: '100%' }}>Next Step</button>
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Upload Materials</h2>
                        <div className="input-group">
                            <label>Question Paper (PDF/Docx)</label>
                            <div className="glass" style={{ padding: '2rem', borderStyle: 'dashed', textAlign: 'center', cursor: 'pointer' }}>
                                <Upload style={{ color: 'var(--primary)', marginBottom: '1rem' }} />
                                <p>Click or drag question paper to upload</p>
                            </div>
                        </div>
                        <div className="input-group">
                            <label>Grading Rubric (Answer Key)</label>
                            <div className="glass" style={{ padding: '2rem', borderStyle: 'dashed', textAlign: 'center', cursor: 'pointer' }}>
                                <FileText style={{ color: 'var(--accent)', marginBottom: '1rem' }} />
                                <p>Upload rubric for peer evaluators</p>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button onClick={() => setStep(1)} className="btn btn-secondary" style={{ flex: 1 }}>Back</button>
                            <button onClick={() => setStep(3)} className="btn btn-primary" style={{ flex: 1 }}>Next Step</button>
                        </div>
                    </motion.div>
                )}

                {step === 3 && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} style={{ textAlign: 'center' }}>
                        <CheckCircle size={64} style={{ color: 'var(--success)', marginBottom: '1.5rem' }} />
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Review & Confirm</h2>
                        <p style={{ marginBottom: '2rem' }}>
                            SECURITY: Once created, identities of students will be mapped to anonymous hash IDs by the system.
                            You will only see the results after the peer evaluation cycle completes.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button onClick={() => setStep(2)} className="btn btn-secondary" style={{ flex: 1 }}>Back</button>
                            <button onClick={() => navigate('/faculty/dashboard')} className="btn btn-primary" style={{ flex: 1 }}>Publish Exam</button>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default CreateExam;
