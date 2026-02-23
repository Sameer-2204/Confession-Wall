import React from 'react';
import LeftSidebar from './LeftSidebar.jsx';
import Feed from './Feed';
import RightSidebar from './RightSidebar.jsx';

const Layout = () => {
  const [currentView, setCurrentView] = React.useState('feed'); // feed, history, saved

  return (
    <div className="app-layout">
      <LeftSidebar currentView={currentView} setCurrentView={setCurrentView} />
      <Feed currentView={currentView} />
      <RightSidebar />
    </div>
  );
};

export default Layout;