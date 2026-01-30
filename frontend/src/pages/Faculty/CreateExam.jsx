import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, Plus, FileText, CheckCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const CreateExam = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '', subject: '', startTime: '', duration: '',
        questionPaper: null, rubric: null
    });

    const handleFileChange = (e, field) => {
        setFormData({ ...formData, [field]: e.target.files[0] });
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        const data = new FormData();
        data.append('title', formData.title);
        data.append('subject', formData.subject);
        data.append('startTime', formData.startTime);
        data.append('duration', formData.duration);
        data.append('facultyId', user.id);
        if (formData.questionPaper) data.append('questionPaper', formData.questionPaper);
        if (formData.rubric) data.append('rubric', formData.rubric);

        try {
            const token = sessionStorage.getItem('authToken');
            const res = await fetch('http://localhost:5000/api/exams', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: data
            });
            const result = await res.json();
            if (res.ok) {
                setStep(3);
            } else {
                alert("Failed to create exam: " + (result.error || "Unknown error"));
            }
        } catch (err) {
            console.error(err);
            alert("Network error: Could not reach the server.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '800px' }}>
            <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ marginBottom: '2rem', border: 'none' }}>
                <ArrowLeft size={18} /> Back
            </button>

            <div className="glass" style={{ padding: '2.5rem' }}>
                {step === 1 && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>General Information</h2>
                        <div className="input-group">
                            <label>Exam Title</label>
                            <input type="text" className="input-field" placeholder="Midterm Exam"
                                value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label>Subject</label>
                            <input type="text" className="input-field" placeholder="Computer Science"
                                value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label>Start Time</label>
                            <input type="datetime-local" className="input-field"
                                value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label>Duration (Minutes)</label>
                            <input type="number" className="input-field"
                                value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} />
                        </div>
                        <button onClick={() => setStep(2)} className="btn btn-primary" style={{ width: '100%' }}>Next Step</button>
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>Upload Materials</h2>
                        <div className="input-group">
                            <label>Question Paper</label>
                            <input type="file" onChange={(e) => handleFileChange(e, 'questionPaper')} />
                        </div>
                        <div className="input-group">
                            <label>Grading Rubric</label>
                            <input type="file" onChange={(e) => handleFileChange(e, 'rubric')} />
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                            <button onClick={() => setStep(1)} className="btn btn-secondary" style={{ flex: 1 }}>Back</button>
                            <button onClick={handleSubmit} className="btn btn-primary" style={{ flex: 1 }} disabled={isLoading}>
                                {isLoading ? <Loader2 className="animate-spin" /> : "Create Exam"}
                            </button>
                        </div>
                    </motion.div>
                )}

                {step === 3 && (
                    <div style={{ textAlign: 'center' }}>
                        <CheckCircle size={64} style={{ color: 'var(--success)', marginBottom: '1.5rem' }} />
                        <h2>Exam Published!</h2>
                        <p style={{ marginBottom: '2rem' }}>The exam is now live for students to attempt.</p>
                        <button onClick={() => navigate('/faculty/dashboard')} className="btn btn-primary">Return to Dashboard</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CreateExam;
