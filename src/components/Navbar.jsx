import React from 'react';

export default function Navbar({ user, activeTab, setActiveTab, onLogout, cartCount }) {
  const getDisplayName = (user) => {
    if (!user) return '';
    return user.displayName || user.email.split('@')[0];
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand" onClick={() => setActiveTab('home')}>
          <span className="brand-icon">🍕</span>
          <span>Pizza Planet</span>
        </div>

        <nav className="nav-links">
          <button 
            className={`nav-link ${activeTab === 'home' ? 'active' : ''}`}
            onClick={() => setActiveTab('home')}
            id="nav-home"
          >
            Home
          </button>
          
          <button 
            className={`nav-link ${activeTab === 'bucket' ? 'active' : ''}`}
            onClick={() => setActiveTab('bucket')}
            id="nav-bucket"
          >
            Bucket {cartCount > 0 && <span className="cart-count-badge">{cartCount}</span>}
          </button>
          
          <button 
            className={`nav-link ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => {
              if (user) {
                setActiveTab('history');
              } else {
                setActiveTab('login');
              }
            }}
            id="nav-history"
          >
            Order History
          </button>

          <button 
            className={`nav-link ${activeTab === 'contact' ? 'active' : ''}`}
            onClick={() => setActiveTab('contact')}
            id="nav-contact"
          >
            Contact
          </button>
        </nav>

        <div className="user-profile-section">
          {user ? (
            <>
              <span className="user-name" id="user-display-name" style={{ marginRight: '10px', fontWeight: 'bold' }}>
                Hi! {getDisplayName(user)}
              </span>
              <button className="btn btn-secondary btn-sm" onClick={onLogout} id="btn-logout">
                Signout
              </button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={() => setActiveTab('login')} id="nav-login-btn">
              Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
