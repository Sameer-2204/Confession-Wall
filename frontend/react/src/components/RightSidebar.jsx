import React, { useState, useEffect } from 'react';
import axios from 'axios';

const RightSidebar = () => {
  const [hotTopics, setHotTopics] = useState([]);
  const [mood, setMood] = useState({ stressed: 0, happy: 0 });

  useEffect(() => {
    const fetchHotTopics = async () => {
      try {
        const res = await axios.get('/hot-topics');
        setHotTopics(res.data);
      } catch (err) {
        console.error('Hot topics error:', err);
      }
    };
    fetchHotTopics();
  }, []);

  useEffect(() => {
    const fetchMood = async () => {
      try {
        const res = await axios.get('/campus-mood');
        setMood(res.data);
      } catch (err) {
        console.error('Mood error:', err);
      }
    };
    fetchMood();
  }, []);

  return (
    <aside className="right-sidebar">
      {/* Search Bar - moved here or can be in Feed header, but Wireframe has Search top right? Let's put one here as widget or top */}
      <input type="text" className="search-bar" placeholder="Search topics (e.g., #exams)..." />

      {/* Rules Widget */}
      <div className="widget-box">
        <h3 className="widget-title">🛡️ Safe Space Rules</h3>
        <ul className="rules-list">
          <li>Be Kind & Support.</li>
          <li>No Names (Anonymity First).</li>
          <li>No Bullying.</li>
        </ul>
      </div>

      {/* Hot Topics Widget */}
      <div className="widget-box">
        <h3 className="widget-title">🔥 Hot Topics</h3>
        <div className="hot-topics">
          {hotTopics.length === 0 ? (
            <p style={{ color: '#777' }}>No trending topics yet</p>
          ) : (
            <div>
              {hotTopics.map(item => (
                <span key={item.topic} className="trend-tag">
                  {item.topic}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Campus Mood Widget */}
      <div className="widget-box">
        <h3 className="widget-title">Campus Mood</h3>

        <div className="mood-row">
          <span>Stressed</span>
          <div className="mood-progress">
            <div className="mood-fill stressed" style={{ width: `${mood.stressed}%` }}></div>
          </div>
          <span>{mood.stressed}%</span>
        </div>

        <div className="mood-row">
          <span>Happy</span>
          <div className="mood-progress">
            <div className="mood-fill happy" style={{ width: `${mood.happy}%` }}></div>
          </div>
          <span>{mood.happy}%</span>
        </div>
      </div>
    </aside>
  );
};

export default RightSidebar;