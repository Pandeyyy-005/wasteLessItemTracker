
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../index.css';

const ResetPassword = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const { token } = useParams();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setError("Passwords don't match");
            return;
        }

        try {
            const res = await axios.put(`http://localhost:5000/api/auth/reset-password/${token}`, { password });
            setSuccess('Password reset successful! Redirecting to login...');

            // Optionally store token and redirect to dashboard
            // localStorage.setItem('token', res.data.token);
            // localStorage.setItem('user', JSON.stringify(res.data.user)); // If you want auto-login

            setTimeout(() => navigate('/login'), 2000);

        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to reset password');
        }
    };

    return (
        <div className="auth-container">
            <div className="card auth-card">
                <h2 className="auth-title">Reset Password</h2>
                <form onSubmit={handleSubmit}>
                    <div className="input-group" style={{ textAlign: 'left' }}>
                        <label>New Password</label>
                        <input
                            type="password"
                            className="input-field"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <div className="input-group" style={{ textAlign: 'left' }}>
                        <label>Confirm Password</label>
                        <input
                            type="password"
                            className="input-field"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </div>
                    {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}
                    {success && <div style={{ color: 'green', marginBottom: '1rem' }}>{success}</div>}
                    <button type="submit" className="btn btn-primary">Reset Password</button>
                </form>
            </div>
        </div>
    );
};

export default ResetPassword;
