import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Auth from './pages/Auth';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Alerts from './pages/Alerts';
import AdminPanel from './pages/AdminPanel';
import Categories from './pages/Categories';
import UsageLog from './pages/UsageLog';
import Profile from './pages/Profile';
import { useState } from 'react';

function PrivateRoute({ isAuthenticated, children }) {
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Auth type="login" setIsAuth={setIsAuthenticated} />} />
        <Route path="/register" element={<Auth type="register" setIsAuth={setIsAuthenticated} />} />

        {/* Public Landing */}
        <Route path="/" element={<Landing />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={<PrivateRoute isAuthenticated={isAuthenticated}><Layout><Dashboard /></Layout></PrivateRoute>} />
        <Route path="/inventory" element={<PrivateRoute isAuthenticated={isAuthenticated}><Layout><Inventory /></Layout></PrivateRoute>} />
        <Route path="/alerts" element={<PrivateRoute isAuthenticated={isAuthenticated}><Layout><Alerts /></Layout></PrivateRoute>} />
        <Route path="/categories" element={<PrivateRoute isAuthenticated={isAuthenticated}><Layout><Categories /></Layout></PrivateRoute>} />
        <Route path="/usage-log" element={<PrivateRoute isAuthenticated={isAuthenticated}><Layout><UsageLog /></Layout></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute isAuthenticated={isAuthenticated}><Layout><Profile /></Layout></PrivateRoute>} />
        <Route path="/admin" element={<PrivateRoute isAuthenticated={isAuthenticated}><Layout><AdminPanel /></Layout></PrivateRoute>} />
      </Routes>
    </Router>
  );
}

export default App;
