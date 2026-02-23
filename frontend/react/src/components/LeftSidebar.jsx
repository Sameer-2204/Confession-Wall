import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import WriteSecretModal from './WriteSecretModal';

const LeftSidebar = ({ currentView, setCurrentView }) => {
  const { user, logout } = useContext(AuthContext);
  const [showModal, setShowModal] = useState(false);

  return (
    <aside className="left-sidebar">
      {/* App Logo */}
      <div className="app-logo">
        <div className="logo-icon">🤫</div>
        <div>
          <div className="logo-text">Unsaid</div>
          {/* <div className="logo-sub">Safe Space</div> */}
        </div>
      </div>

      {/* Navigation */}
      <nav className="nav-menu">
        <button
          className={`nav-item ${currentView === 'feed' ? 'active' : ''}`}
          onClick={() => setCurrentView('feed')}
        >
          <span>🏠</span> Campus Feed
        </button>
        <button
          className={`nav-item ${currentView === 'history' ? 'active' : ''}`}
          onClick={() => setCurrentView('history')}
        >
          <span>📜</span> My History
        </button>
        <button
          className={`nav-item ${currentView === 'saved' ? 'active' : ''}`}
          onClick={() => setCurrentView('saved')}
        >
          <span>🔖</span> Saved
        </button>
      </nav>

      {/* Bottom Actions */}
      <button className="cta-button" onClick={() => setShowModal(true)}>
        <span>✎</span> Share a Secret
      </button>

      {/* User / Logout */}
      {user && (
        <button className="nav-item" onClick={logout} style={{ marginTop: '10px' }}>
          <span>🚪</span> Logout ({user?.name?.split(' ')[0]})
        </button>
      )}

      {showModal && <WriteSecretModal onClose={() => setShowModal(false)} />}
    </aside>
  );
};

export default LeftSidebar;