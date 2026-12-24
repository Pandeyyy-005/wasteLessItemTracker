import { useEffect, useState } from 'react';
import axios from 'axios';

const AdminPanel = () => {
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await axios.get('http://localhost:5000/api/users', {
                    headers: { 'x-auth-token': token }
                });
                setUsers(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchUsers();
    }, []);

    return (
        <div className="page-container">
            <div>
                <h1 className="page-title">Admin Panel</h1>
            </div>
            <div className="card">
                <h2>User Management</h2>
                <p style={{ marginBottom: '1rem', color: '#666' }}>Manage application users here.</p>

                {users.length === 0 ? (
                    <div style={{ marginTop: '2rem', textAlign: 'center', color: '#666' }}>
                        No users found or unauthorized.
                    </div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}>
                                <th style={{ padding: '0.5rem' }}>Name</th>
                                <th style={{ padding: '0.5rem' }}>Email</th>
                                <th style={{ padding: '0.5rem' }}>Admin</th>
                                <th style={{ padding: '0.5rem' }}>Joined</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user._id} style={{ borderBottom: '1px solid #eee' }}>
                                    <td style={{ padding: '0.5rem' }}>{user.displayName}</td>
                                    <td style={{ padding: '0.5rem' }}>{user.email}</td>
                                    <td style={{ padding: '0.5rem' }}>{user.isAdmin ? 'Yes' : 'No'}</td>
                                    <td style={{ padding: '0.5rem' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default AdminPanel;
