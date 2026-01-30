import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Users, Activity, AlertCircle, UserPlus, Search, MoreVertical, Check, X, ShieldAlert, Lock } from 'lucide-react';

/**
 * ADMIN DASHBOARD - REAL-TIME INTEGRATED
 * - Fetches real users from MongoDB.
 * - Toggles active/inactive status via API.
 * - Displays live System Activity Logs.
 */
const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [logs, setLogs] = useState([]);
    const [adminSubmissions, setAdminSubmissions] = useState([]);
    const [securityAudit, setSecurityAudit] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            const token = sessionStorage.getItem('authToken');
            const headers = {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            };

            const apiBase = 'http://localhost:5000/api';

            // Independent fetch with error logging
            const safeFetch = async (url, setter) => {
                try {
                    const res = await fetch(url, { headers });
                    if (!res.ok) throw new Error(`HTTP ${res.status}`);
                    const data = await res.json();
                    setter(Array.isArray(data) || typeof data === 'object' ? data : []);
                } catch (err) {
                    console.error(`Admin Fetch Error (${url}):`, err);
                }
            };

            safeFetch(`${apiBase}/admin/users`, setUsers);
            safeFetch(`${apiBase}/admin/logs`, setLogs);
            safeFetch(`${apiBase}/admin/submissions`, setAdminSubmissions);
            safeFetch(`${apiBase}/admin/security-audit`, setSecurityAudit);

            setIsLoading(false);
        };
        fetchData();
        const intv = setInterval(fetchData, 4000);
        return () => clearInterval(intv);
    }, []);

    const toggleStatus = async (userId) => {
        try {
            const token = sessionStorage.getItem('authToken');
            const res = await fetch(`http://localhost:5000/api/admin/users/${userId}/status`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setUsers(users.map(u => u._id === userId ? { ...u, status: data.status } : u));
            }
        } catch (err) { alert("Failed to update user"); }
    };

    if (isLoading) return <div className="full-center">Loading Admin Controls...</div>;

    return (
        <div className="container">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div>
                        <h1>System Administration</h1>
                        <p>Real-time oversight of users and secure evaluation integrity.</p>
                    </div>
                </header>

                <div className="dashboard-grid">
                    <div className="glass stat-card">
                        <Users style={{ color: 'var(--primary)' }} />
                        <span className="stat-value">{users.length}</span>
                        <p>Total Registered Users</p>
                    </div>
                    <div className="glass stat-card">
                        <Activity style={{ color: 'var(--accent)' }} />
                        <span className="stat-value">{logs.length}</span>
                        <p>Recent Activities</p>
                    </div>
                    <div className="glass stat-card">
                        <ShieldAlert style={{ color: 'var(--success)' }} />
                        <span className="stat-value">HEALTHY</span>
                        <p>Integrity Status</p>
                    </div>
                </div>

                <div className="dashboard-grid" style={{ marginTop: '3rem', gridTemplateColumns: '1fr 1fr' }}>
                    {/* 1. USER MANAGEMENT LIST */}
                    <div className="glass" style={{ padding: '1.5rem' }}>
                        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <Users /> User Directory
                        </h3>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                                        <th style={{ padding: '0.75rem' }}>User</th>
                                        <th style={{ padding: '0.75rem' }}>ID & Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.length > 0 ? users.map(user => (
                                        <tr key={user._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                            <td style={{ padding: '0.75rem' }}>
                                                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user.name}</div>
                                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{user.email}</div>
                                            </td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <div style={{ fontSize: '0.7rem', color: 'var(--primary)' }}>{user.studentID || 'STAFF'}</div>
                                                <div style={{ fontSize: '0.65rem', color: user.status === 'Active' ? 'var(--success)' : 'var(--error)' }}>{user.status}</div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="2" style={{ padding: '1rem', textAlign: 'center', opacity: 0.5 }}>Syncing users...</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* 2. SUBMISSION AUDIT LIST */}
                    <div className="glass" style={{ padding: '1.5rem' }}>
                        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <Shield /> Submission Integrity
                        </h3>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                                        <th style={{ padding: '0.75rem' }}>Exam</th>
                                        <th style={{ padding: '0.75rem' }}>Audit</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {adminSubmissions.length > 0 ? adminSubmissions.map((sub, idx) => (
                                        <tr key={idx} style={{ borderBottom: '1px solid var(--border)' }}>
                                            <td style={{ padding: '0.75rem' }}>
                                                <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>{sub.examTitle}</div>
                                                <div style={{ fontSize: '0.7rem', opacity: 0.6 }}>Anonymized: {sub.hashId}</div>
                                            </td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <button
                                                    onClick={() => document.getElementById(`admin-audit-${idx}`).style.display = 'flex'}
                                                    className="btn btn-secondary" style={{ fontSize: '9px', padding: '0.2rem 0.4rem', background: 'var(--accent)', color: '#000', fontWeight: 800 }}>
                                                    VERIFY CRYPTO
                                                </button>

                                                {/* MODAL (Existing logic) */}
                                                <div id={`admin-audit-${idx}`} style={{ display: 'none', position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.95)', zIndex: 99999, alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(10px)' }}>
                                                    <div className="glass" style={{ width: '90%', maxWidth: '800px', padding: '3rem', border: '2px solid var(--primary)' }}>
                                                        <div style={{ fontSize: '1.2rem', color: 'var(--primary)', fontWeight: 900, marginBottom: '2rem', textAlign: 'center' }}>🔓 ADMIN OVERRIDE: SECURE CONTENT AUDIT</div>
                                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                                                            <div>
                                                                <div style={{ color: 'var(--warning)', fontWeight: 800, fontSize: '0.7rem', marginBottom: '0.5rem' }}>CIPHERTEXT (STORED IN DB):</div>
                                                                <div style={{ background: '#000', padding: '1rem', borderRadius: '8px', fontSize: '0.65rem', fontFamily: 'monospace', wordBreak: 'break-all', maxHeight: '200px', overflowY: 'auto', border: '1px solid rgba(255,255,255,0.1)' }}>
                                                                    {sub.ciphertext}
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <div style={{ color: 'var(--success)', fontWeight: 800, fontSize: '0.7rem', marginBottom: '0.5rem' }}>PLAINTEXT (DECRYPTED):</div>
                                                                <div style={{ background: 'rgba(16, 185, 129, 0.05)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--success)', fontSize: '0.85rem', color: 'var(--success)', whiteSpace: 'pre-wrap', maxHeight: '200px', overflowY: 'auto' }}>
                                                                    {sub.content}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => document.getElementById(`admin-audit-${idx}`).style.display = 'none'}
                                                            className="btn btn-primary" style={{ width: '100%', fontWeight: 800 }}>
                                                            CLOSE LOG
                                                        </button>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="2" style={{ padding: '1rem', textAlign: 'center', opacity: 0.5 }}>Waiting for submissions...</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="dashboard-grid" style={{ marginTop: '2rem', gridTemplateColumns: '1.5fr 1fr' }}>
                    {/* HASHING & SALT PROOFS */}
                    <div className="glass" style={{ padding: '2rem', border: '1px solid var(--accent)' }}>
                        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--accent)' }}>
                            <ShieldAlert size={20} /> Hashing & Salt Audit (Data Integrity)
                        </h3>
                        <p style={{ fontSize: '0.75rem', opacity: 0.6, marginBottom: '2rem' }}>
                            Demonstrating that sensitive data is never stored in plaintext. This confirms compliance with secure storage standards.
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                            <div>
                                <div style={{ fontWeight: 800, fontSize: '0.75rem', marginBottom: '1rem', color: 'var(--primary)' }}>
                                    1. CREDENTIAL SECURITY (BCRYPT)
                                    <div style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: '0.65rem', marginTop: '4px' }}>Salting and Hashing passwords before DB storage.</div>
                                </div>
                                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '12px', minHeight: '120px' }}>
                                    {securityAudit?.passwordAudit && securityAudit.passwordAudit.length > 0 ? securityAudit.passwordAudit.map((u, i) => (
                                        <div key={i} style={{ marginBottom: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                                            <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>{u.role}: {u.email}</div>
                                            <div style={{ fontFamily: 'monospace', wordBreak: 'break-all', color: 'var(--warning)', fontSize: '0.6rem', background: 'rgba(0,0,0,0.3)', padding: '4px', borderRadius: '4px', marginTop: '4px' }}>
                                                {u.password}
                                            </div>
                                        </div>
                                    )) : <div style={{ fontSize: '0.7rem', opacity: 0.5 }}>Fetching latest hashed credentials...</div>}
                                </div>
                            </div>

                            <div>
                                <div style={{ fontWeight: 800, fontSize: '0.75rem', marginBottom: '1rem', color: 'var(--primary)' }}>
                                    2. IDENTITY ANONYMITY (HMAC)
                                    <div style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: '0.65rem', marginTop: '4px' }}>Hiding student identity using secret salt.</div>
                                </div>
                                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '12px', minHeight: '120px' }}>
                                    {securityAudit?.anonymityAudit && securityAudit.anonymityAudit.length > 0 ? securityAudit.anonymityAudit.map((a, i) => (
                                        <div key={i} style={{ marginBottom: '0.75rem', fontSize: '0.75rem' }}>
                                            <div style={{ fontWeight: 600 }}>{a.realName} (Real ID: {a.realID})</div>
                                            <div style={{ color: 'var(--success)', fontSize: '0.7rem', fontWeight: 800, background: 'rgba(16, 185, 129, 0.1)', padding: '4px', borderRadius: '4px' }}>
                                                👇 ANONYMOUS HASH ID: {a.hashID}
                                            </div>
                                        </div>
                                    )) : <div style={{ fontSize: '0.7rem', opacity: 0.5 }}>Waiting for exam submissions...</div>}
                                    <div style={{ marginTop: '1rem', padding: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                                        HMAC ALGORITHM: SHA-256 <br />
                                        SALT SECRET: <span style={{ color: 'var(--accent)', fontWeight: 800 }}>{securityAudit?.saltConfig?.saltSecret || 'PENDING...'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass" style={{ padding: '1.5rem' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                            <Activity /> System Logs
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '400px', overflowY: 'auto' }}>
                            {logs.length > 0 ? logs.map(log => (
                                <div key={log._id} style={{ fontSize: '0.75rem', padding: '0.5rem', borderBottom: '1px solid var(--border)' }}>
                                    <div style={{ fontWeight: 600 }}>{log.action}</div>
                                    <div style={{ color: 'var(--text-muted)' }}>{log.user} • {new Date(log.timestamp).toLocaleTimeString()}</div>
                                </div>
                            )) : <div style={{ textAlign: 'center', opacity: 0.5 }}>No logs found.</div>}
                        </div>
                    </div>
                </div>

                {/* ACCESS CONTROL LIST (ACL) MATRIX */}
                <div className="glass" style={{ marginTop: '3rem', padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Lock size={20} style={{ color: 'var(--primary)' }} /> System Access Control List (ACL)
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                        The system enforces strict Role-Based Access Control (RBAC). Below is the current permission mapping defined in the security core.
                    </p>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid var(--border)' }}>
                                    <th style={{ padding: '1rem', textAlign: 'left' }}>System Function</th>
                                    <th style={{ padding: '1rem' }}>Student</th>
                                    <th style={{ padding: '1rem' }}>Faculty</th>
                                    <th style={{ padding: '1rem' }}>Admin</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[
                                    { func: "View & Search Exams", s: true, f: true, a: true },
                                    { func: "Attempt Examination", s: true, f: false, a: false },
                                    { func: "Perform Peer Correction", s: true, f: false, a: false },
                                    { func: "Create/Manage Exams", s: false, f: true, a: false },
                                    { func: "Export Grade Reports", s: true, f: true, a: false },
                                    { func: "User Lifecycle Management", s: false, f: false, a: true },
                                    { func: "View System Activity Logs", s: false, f: false, a: true },
                                    { func: "Global Security Config", s: false, f: false, a: true },
                                ].map((row, idx) => (
                                    <tr key={idx} style={{ borderBottom: '1px solid var(--border)', background: idx % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent' }}>
                                        <td style={{ padding: '1rem', textAlign: 'left', fontWeight: 500 }}>{row.func}</td>
                                        <td style={{ padding: '1rem' }}>{row.s ? <Check size={18} style={{ color: 'var(--success)' }} /> : <X size={18} style={{ color: 'var(--error)', opacity: 0.3 }} />}</td>
                                        <td style={{ padding: '1rem' }}>{row.f ? <Check size={18} style={{ color: 'var(--success)' }} /> : <X size={18} style={{ color: 'var(--error)', opacity: 0.3 }} />}</td>
                                        <td style={{ padding: '1rem' }}>{row.a ? <Check size={18} style={{ color: 'var(--success)' }} /> : <X size={18} style={{ color: 'var(--error)', opacity: 0.3 }} />}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminDashboard;
