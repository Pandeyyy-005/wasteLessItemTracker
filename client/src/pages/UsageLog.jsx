import { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle, Trash2 } from 'lucide-react';
import '../index.css';

const UsageLog = () => {
    const [logs, setLogs] = useState([]);
    const [stats, setStats] = useState({ used: 0, wasted: 0 });

    useEffect(() => {
        fetchLogs();
        fetchStats();

        // Refresh periodically (in case user returns from the email flow)
        const interval = setInterval(() => {
            fetchLogs();
            fetchStats();
        }, 10000); // every 10 seconds

        // Also refresh when the window/tab becomes active
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                fetchLogs();
                fetchStats();
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            clearInterval(interval);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, []);

    const fetchLogs = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/logs', {
                headers: { 'x-auth-token': token }
            });
            setLogs(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/logs/stats', {
                headers: { 'x-auth-token': token }
            });
            setStats(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="page-container">
            <h1 className="page-title">Usage Log</h1>
            <p className="page-subtitle">Track how your food was consumed</p>

            <div className="stats-grid" style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="card stat-card">
                    <div className="stat-icon" style={{ backgroundColor: '#e6f4ea', color: '#1e8e3e' }}>
                        <CheckCircle size={24} />
                    </div>
                    <div>
                        <h3 className="stat-value">{stats.used}</h3>
                        <p className="stat-label">Items Used</p>
                    </div>
                </div>
                <div className="card stat-card">
                    <div className="stat-icon" style={{ backgroundColor: '#fce8e6', color: '#d93025' }}>
                        <Trash2 size={24} />
                    </div>
                    <div>
                        <h3 className="stat-value">{stats.wasted}</h3>
                        <p className="stat-label">Items Wasted</p>
                    </div>
                </div>
            </div>

            <div className="card full-width" style={{ marginTop: '2rem' }}>
                {logs.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
                        No logs yet. Mark items as used or wasted to see them here.
                    </div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #eee', textAlign: 'left' }}>
                                <th style={{ padding: '1rem', color: '#444' }}>Item</th>
                                <th style={{ padding: '1rem', color: '#444' }}>Action</th>
                                <th style={{ padding: '1rem', color: '#444' }}>Quantity</th>
                                <th style={{ padding: '1rem', color: '#444' }}>Date</th>
                                <th style={{ padding: '1rem', color: '#444' }}>Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map(log => (
                                <tr key={log._id} style={{ borderBottom: '1px solid #f5f5f5' }}>
                                    <td style={{ padding: '1rem' }}>{log.item ? log.item.name : 'Unknown Item'}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span className={`badge ${log.action === 'used' ? 'badge-success' : 'badge-danger'}`}>
                                            {log.action}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>{log.quantity}</td>
                                    <td style={{ padding: '1rem' }}>{new Date(log.timestamp).toLocaleDateString()}</td>
                                    <td style={{ padding: '1rem', color: '#666' }}>{log.notes || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default UsageLog;
