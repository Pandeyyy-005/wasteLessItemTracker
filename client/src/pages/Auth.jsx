import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import axios from 'axios';
import '../index.css';

const Auth = ({ type, setIsAuth }) => {
    const [formData, setFormData] = useState({
        displayName: '',
        email: '', // Default for demo
        password: ''
    });
    const [passwordError, setPasswordError] = useState('');
    const navigate = useNavigate();
    const isRegister = type === 'register';

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (e.target.name === 'password') setPasswordError('');
    };

    const validatePassword = (pwd) => {
        const hasLower = /[a-z]/.test(pwd);
        const hasUpper = /[A-Z]/.test(pwd);
        const hasNumber = /\d/.test(pwd);
        const hasSpecial = /[^A-Za-z0-9]/.test(pwd);
        const valid = hasLower && hasUpper && hasNumber && hasSpecial;
        return { hasLower, hasUpper, hasNumber, hasSpecial, valid };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isRegister) {
                const { valid } = validatePassword(formData.password);
                if (!valid) {
                    setPasswordError('Password must include uppercase, lowercase, a number, and a special character.');
                    return;
                }
            }
            const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
            // In real app use localhost:5000 or proxy
            const res = await axios.post(`http://localhost:5000${endpoint}`, formData);
            if (isRegister) {
                alert('Registration successful. Please sign in.');
                navigate('/login');
                return;
            }
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            setIsAuth(true);
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            const errorMsg = err.response?.data?.msg || 'Authentication failed';
            alert(errorMsg);
        }
    };

    return (
        <div className="auth-container">
            <div className="card auth-card">
                <div className="logo-icon">
                    <Leaf size={24} />
                </div>
                <h1 className="auth-title">Wasteless</h1>
                <p className="auth-subtitle">
                    {isRegister ? 'Create a new account' : 'Sign in to your account'}
                </p>

                <form onSubmit={handleSubmit}>
                    {isRegister && (
                        <div className="input-group" style={{ textAlign: 'left' }}>
                            <label>Display Name</label>
                            <input
                                type="text"
                                name="displayName"
                                className="input-field"
                                value={formData.displayName}
                                onChange={handleChange}
                                placeholder="tom"
                            />
                        </div>
                    )}

                    <div className="input-group" style={{ textAlign: 'left' }}>
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            className="input-field"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="name@example.com"
                        />
                    </div>

                    <div className="input-group" style={{ textAlign: 'left' }}>
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            className="input-field"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="•••••••"
                        />
                        {passwordError && (
                            <div style={{ color: '#d93025', fontSize: '0.85rem', marginTop: '6px' }}>{passwordError}</div>
                        )}
                    </div>

                    <button type="submit" className="btn btn-primary">
                        {isRegister ? 'Sign Up' : 'Sign In'}
                    </button>
                </form>

                <div style={{ marginTop: '1.5rem', fontSize: '0.9rem', color: '#666' }}>
                    {isRegister ? (
                        <>Already have an account? <Link to="/login" className="link">Sign in</Link></>
                    ) : (
                        <>Don't have an account? <Link to="/register" className="link">Sign up</Link></>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Auth;
