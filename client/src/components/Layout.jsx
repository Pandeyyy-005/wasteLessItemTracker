import Sidebar from './Sidebar';

const Layout = ({ children, title, actions }) => {
    // Get user initial from local storage
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const initial = user.displayName ? user.displayName[0].toUpperCase() : 'U';

    return (
        <div className="dashboard-layout">
            <Sidebar />
            <div className="main-content">
                <header className="header">
                    <div>
                        <h1>{title}</h1>
                        {/* Subtitle could be passed as prop if needed */}
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        {actions}
                        {/* Profile icon removed as requested */}
                    </div>
                </header>
                {children}
            </div>
        </div>
    );
};

export default Layout;
