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
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [uRes, lRes] = await Promise.all([
                    fetch('http://localhost:5000/api/admin/users'),
                    fetch('http://localhost:5000/api/admin/logs')
                ]);
                const uData = await uRes.json();
                const lData = await lRes.json();
                setUsers(uData);
                setLogs(lData);
            } catch (err) {
                console.error("Fetch failed", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const toggleStatus = async (userId) => {
        try {
            const res = await fetch(`http://localhost:5000/api/admin/users/${userId}/status`, { method: 'PATCH' });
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

                <div className="dashboard-grid" style={{ marginTop: '3rem', gridTemplateColumns: '2fr 1fr' }}>
                    <div className="glass" style={{ padding: '1.5rem' }}>
                        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <Users /> User Management
                        </h3>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                                        <th style={{ padding: '1rem' }}>User</th>
                                        <th style={{ padding: '1rem' }}>Role</th>
                                        <th style={{ padding: '1rem' }}>Status</th>
                                        <th style={{ padding: '1rem' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(user => (
                                        <tr key={user._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                            <td style={{ padding: '1rem' }}>
                                                <div style={{ fontWeight: 600 }}>{user.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</div>
                                                <div style={{ fontSize: '0.7rem', color: 'var(--primary)' }}>ID: {user.studentID}</div>
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <span className={`badge ${user.role === 'ADMIN' ? 'badge-admin' :
                                                        user.role === 'FACULTY' ? 'badge-faculty' :
                                                            'badge-student'
                                                    }`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <span style={{ fontSize: '0.85rem', color: user.status === 'Active' ? 'var(--success)' : 'var(--error)' }}>
                                                    {user.status}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <button onClick={() => toggleStatus(user._id)} className="btn btn-secondary" style={{ padding: '0.4rem' }} title="Toggle Account Status">
                                                    {user.status === 'Active' ? <X size={14} /> : <Check size={14} />}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="glass" style={{ padding: '1.5rem' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                            <Activity /> System Logs
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {logs.map(log => (
                                <div key={log._id} style={{ fontSize: '0.8rem', padding: '0.5rem', borderBottom: '1px solid var(--border)' }}>
                                    <div style={{ fontWeight: 600 }}>{log.action}</div>
                                    <div style={{ color: 'var(--text-muted)' }}>{log.user} • {new Date(log.timestamp).toLocaleTimeString()}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminDashboard;
