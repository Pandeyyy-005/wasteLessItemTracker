
import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import '../index.css';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            await axios.post('http://localhost:5000/api/auth/forgot-password', { email });
            setMessage('Email sent! Check your inbox.');
        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to send email');
        }
    };

    return (
        <div className="auth-container">
            <div className="card auth-card">
                <h2 className="auth-title">Forgot Password</h2>
                <p className="auth-subtitle">Enter your email to reset password</p>

                {message && <div style={{ color: 'green', marginBottom: '1rem' }}>{message}</div>}
                {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="input-group" style={{ textAlign: 'left' }}>
                        <label>Email</label>
                        <input
                            type="email"
                            className="input-field"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="btn btn-primary">Send Reset Link</button>
                </form>
                <div style={{ marginTop: '1rem' }}>
                    <Link to="/login" className="link">Back to Login</Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
