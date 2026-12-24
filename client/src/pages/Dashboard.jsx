import { useEffect, useState } from 'react';
import { Package, AlertTriangle, Trash2, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';

const Dashboard = () => {
    const [stats, setStats] = useState({
        active: 0,
        expiring: 0,
        expired: 0,
        used: 0,
        wasted: 0
    });
    const [weeklyData, setWeeklyData] = useState([]);
    const [monthlyData, setMonthlyData] = useState([]);
    const [yearlyData, setYearlyData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');

                const [itemsRes, logsRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/items', { headers: { 'x-auth-token': token } }),
                    axios.get('http://localhost:5000/api/logs', { headers: { 'x-auth-token': token } })
                ]);

                const items = itemsRes.data;
                const logs = logsRes.data;

                const now = new Date();
                const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

                const active = items.filter(i => i.status === 'active').length;
                const expiring = items.filter(i => i.status === 'active' && new Date(i.expiryDate) < nextWeek).length;
                const expired = items.filter(i => i.status === 'expired' || (i.status === 'active' && new Date(i.expiryDate) < now)).length;
                const used = logs.filter(l => l.action === 'used').length;
                const wasted = logs.filter(l => l.action === 'wasted').length;

                setStats({ active, expiring, expired, used, wasted });

                calculateWeeklyData(items, logs);
                calculateMonthlyData(items, logs);
                calculateYearlyData(items, logs);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const calculateWeeklyData = (items, logs) => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const today = new Date();
        const weekData = days.map((name, idx) => {
            const date = new Date(today);
            date.setDate(date.getDate() - (today.getDay() - idx));
            const dateStr = date.toISOString().split('T')[0];

            const dayItems = items.filter(item => {
                const itemDate = new Date(item.addedDate || item.purchaseDate || item.createdAt);
                if (isNaN(itemDate)) return false;
                return itemDate.toISOString().split('T')[0] === dateStr;
            });

            const dayLogs = logs.filter(log => {
                const logDate = new Date(log.timestamp);
                return !isNaN(logDate) && logDate.toISOString().split('T')[0] === dateStr;
            });

            return {
                name,
                active: dayItems.length,
                used: dayLogs.filter(l => l.action === 'used').length,
                wasted: dayLogs.filter(l => l.action === 'wasted').length
            };
        });
        setWeeklyData(weekData);
    };

    const calculateMonthlyData = (items, logs) => {
        const today = new Date();
        const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
        const monthData = [];

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(today.getFullYear(), today.getMonth(), day);
            const dateStr = date.toISOString().split('T')[0];

            const dayItems = items.filter(item => {
                const itemDate = new Date(item.addedDate || item.purchaseDate || item.createdAt);
                return !isNaN(itemDate) && itemDate.toISOString().split('T')[0] === dateStr;
            });

            const dayLogs = logs.filter(log => {
                const logDate = new Date(log.timestamp);
                return !isNaN(logDate) && logDate.toISOString().split('T')[0] === dateStr;
            });

            monthData.push({
                name: `${day}`,
                active: dayItems.length,
                used: dayLogs.filter(l => l.action === 'used').length,
                wasted: dayLogs.filter(l => l.action === 'wasted').length
            });
        }
        setMonthlyData(monthData);
    };

    const calculateYearlyData = (items, logs) => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const today = new Date();
        const yearData = months.map((name, idx) => {
            const monthItems = items.filter(item => {
                const itemDate = new Date(item.addedDate || item.purchaseDate || item.createdAt);
                return !isNaN(itemDate) && itemDate.getMonth() === idx && itemDate.getFullYear() === today.getFullYear();
            });

            const monthLogs = logs.filter(log => {
                const logDate = new Date(log.timestamp);
                return !isNaN(logDate) && logDate.getMonth() === idx && logDate.getFullYear() === today.getFullYear();
            });

            return {
                name,
                active: monthItems.filter(i => i.status === 'active').length,
                used: monthLogs.filter(l => l.action === 'used').length,
                wasted: monthLogs.filter(l => l.action === 'wasted').length
            };
        });
        setYearlyData(yearData);
    };

    return (
        <div className="page-container">
            <h1 className="page-title">Dashboard</h1>
            
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon green"><Package /></div>
                    <div className="stat-info">
                        <h3>{stats.active}</h3>
                        <p>Total Active</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon yellow"><AlertTriangle /></div>
                    <div className="stat-info">
                        <h3>{stats.expiring}</h3>
                        <p>Expiring Soon</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon red"><Trash2 /></div>
                    <div className="stat-info">
                        <h3>{stats.expired}</h3>
                        <p>Expired</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon green"><CheckCircle /></div>
                    <div className="stat-info">
                        <h3>{stats.used}</h3>
                        <p>Used This Week</p>
                    </div>
                </div>
            </div>

            <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', marginTop: '2rem' }}>
                <div className="chart-card">
                    <h3>Weekly Activity</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={weeklyData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="active" fill="#2E7D32" radius={[4, 4, 0, 0]} name="Active" />
                                <Bar dataKey="used" fill="#1976D2" radius={[4, 4, 0, 0]} name="Used" />
                                <Bar dataKey="wasted" fill="#D32F2F" radius={[4, 4, 0, 0]} name="Wasted" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="chart-card">
                    <h3>Monthly Activity (This Month)</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={monthlyData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="active" fill="#2E7D32" radius={[4, 4, 0, 0]} name="Active" />
                                <Bar dataKey="used" fill="#1976D2" radius={[4, 4, 0, 0]} name="Used" />
                                <Bar dataKey="wasted" fill="#D32F2F" radius={[4, 4, 0, 0]} name="Wasted" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="chart-card">
                    <h3>Yearly Activity (This Year)</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={yearlyData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="active" fill="#2E7D32" radius={[4, 4, 0, 0]} name="Active" />
                                <Bar dataKey="used" fill="#1976D2" radius={[4, 4, 0, 0]} name="Used" />
                                <Bar dataKey="wasted" fill="#D32F2F" radius={[4, 4, 0, 0]} name="Wasted" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
