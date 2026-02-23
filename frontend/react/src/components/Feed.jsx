import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import ConfessionCard from './ConfessionCard';
import { AuthContext } from '../context/AuthContext';

const Feed = ({ currentView }) => {
  const [confessions, setConfessions] = useState([]);
  const { user } = useContext(AuthContext);
  const [filter, setFilter] = useState('latest'); // latest, trending, class

  const fetchConfessions = async () => {
    try {
      let url = '/confession';

      if (currentView === 'history') {
        url = '/confession/my-history';
      } else if (currentView === 'saved') {
        url = '/confession/saved';
      } else {
        // Feed view: check sub-tabs
        if (filter === 'trending') url = '/confession?filter=trending';
        else if (filter === 'class') url = '/confession?filter=class';
        else url = '/confession'; // latest
      }

      console.log(`[DEBUG] Fetching confessions: View=${currentView}, Filter=${filter}, URL=${url}`);
      const res = await axios.get(url, { withCredentials: true });
      setConfessions(res.data);
    } catch (err) {
      console.error(err);
      setConfessions([]);
    }
  };

  useEffect(() => {
    fetchConfessions();
  }, [currentView, filter]);

  const addConfession = (newConfession) => {
    setConfessions(prev => [newConfession, ...prev]);
  };

  const updateConfession = (updated) => {
    setConfessions(prev => prev.map(c => c._id === updated._id ? updated : c));
  };

  const deleteConfession = (id) => {
    setConfessions(prev => prev.filter(c => c._id !== id));
  };

  const getTitle = () => {
    if (currentView === 'history') return 'My History';
    if (currentView === 'saved') return 'Saved Confessions';
    return 'Campus Feed';
  };

  return (
    <main className="feed-container">
      {/* Header */}
      <div className="feed-header">
        <p className="welcome-msg">
          {/* <span className="status-dot"></span> Welcome back, friend. */}
        </p>
        <h1 className="feed-title">{getTitle()}</h1>
      </div>

      {/* Tabs - Only show in main feed */}
      {currentView === 'feed' && (
        <div className="feed-tabs">
          <div className={`tab ${filter === 'latest' ? 'active' : ''}`} onClick={() => setFilter('latest')}>
            Latest
          </div>
          <div className={`tab ${filter === 'trending' ? 'active' : ''}`} onClick={() => setFilter('trending')}>
            Trending
          </div>
          <div className={`tab ${filter === 'class' ? 'active' : ''}`} onClick={() => setFilter('class')}>
            My Class
          </div>
        </div>
      )}

      {/* Confession List */}
      <div className="confession-list">
        {confessions.length === 0 ? (
          <div style={{ color: '#777', textAlign: 'center', marginTop: '40px' }}>
            No confessions found here... yet. 🕸️
          </div>
        ) : (
          confessions.map(confession => (
            <ConfessionCard
              key={confession._id}
              confession={confession}
              currentUser={user}
              onConfessionUpdated={updateConfession}
              onConfessionDeleted={deleteConfession}
            />
          ))
        )}
      </div>
    </main>
  );
};

export default Feed;