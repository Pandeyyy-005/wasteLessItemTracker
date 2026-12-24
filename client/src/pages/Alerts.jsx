import { useEffect, useState } from 'react';
import { CheckCircle, AlertTriangle } from 'lucide-react';
import axios from 'axios';

const Alerts = () => {
    const [expiringItems, setExpiringItems] = useState([]);

    useEffect(() => {
        const fetchItems = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await axios.get('http://localhost:5000/api/items', {
                    headers: { 'x-auth-token': token }
                });
                const items = res.data;
                const now = new Date();
                const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

                const filtered = items.filter(i =>
                    i.status === 'active' && new Date(i.expiryDate) < nextWeek
                );
                setExpiringItems(filtered);
            } catch (err) {
                console.error(err);
            }
        };
        fetchItems();
    }, []);

    return (
        <div className="page-container">
            <div>
                <h1 className="page-title">Alerts</h1>
                <p className="page-subtitle">Items that need your attention</p>
            </div>

            {expiringItems.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                    <div style={{ marginBottom: '1rem', color: '#2E7D32' }}>
                        <CheckCircle size={48} />
                    </div>
                    <h3 style={{ color: '#666', fontWeight: 'normal' }}>All good! No items expiring soon.</h3>
                </div>
            ) : (
                <div className="card">
                    <h3>Expiring Soon</h3>
                    <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                        <tbody>
                            {expiringItems.map(item => (
                                <tr key={item._id} style={{ borderBottom: '1px solid #eee' }}>
                                    <td style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <AlertTriangle color="#fbc02d" size={16} />
                                        {item.name}
                                    </td>
                                    <td style={{ padding: '0.5rem' }}>{item.quantity} {item.unit}</td>
                                    <td style={{ padding: '0.5rem', color: '#c62828' }}>{new Date(item.expiryDate).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Alerts;
