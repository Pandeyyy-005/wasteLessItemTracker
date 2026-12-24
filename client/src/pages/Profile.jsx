import { useState, useEffect } from 'react';
import axios from 'axios';
import '../index.css';

const Profile = () => {
    const [user, setUser] = useState({ displayName: '', email: '', profileImage: '' });
    const [isEditing, setIsEditing] = useState(true); // Default to editing based on screenshot style

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const handleChange = (e) => {
        setUser({ ...user, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Update in backend
            const res = await axios.put('http://localhost:5000/api/users/profile', {
                userId: user.id || user._id, // Handle both id formats
                displayName: user.displayName,
                profileImage: user.profileImage
            });

            // Update local storage
            const updatedUser = { ...user, ...res.data };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setUser(updatedUser);

            alert('Profile updated successfully!');
        } catch (err) {
            console.error('Error updating profile', err);
            alert('Failed to update profile');
        }
    };

    return (
        <div className="page-container">
            <h1 className="page-title">Profile</h1>
            <p className="page-subtitle">Manage your account</p>

            <div className="card" style={{ maxWidth: '600px', marginTop: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        backgroundColor: '#e6f4ea',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '2rem',
                        color: '#1e8e3e',
                        overflow: 'hidden'
                    }}>
                        {user.profileImage ? (
                            <img src={user.profileImage} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'
                        )}
                    </div>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '1.5rem' }}>{user.displayName}</h2>
                        <p style={{ margin: '0.2rem 0 0 0', color: '#666' }}>{user.email}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label>Display Name</label>
                        <input
                            type="text"
                            name="displayName"
                            className="input-field"
                            value={user.displayName}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="input-group">
                        <label>Email</label>
                        <input
                            type="email"
                            className="input-field"
                            value={user.email}
                            disabled
                            style={{ backgroundColor: '#f9f9f9', cursor: 'not-allowed' }}
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                        Save Changes
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Profile;
