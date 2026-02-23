import React, { useState } from 'react';
import axios from 'axios';

const ConfessionCard = ({ confession, currentUser, onConfessionUpdated, onConfessionDeleted }) => {
  const [showEdit, setShowEdit] = useState(false);
  const [editText, setEditText] = useState(confession.text);
  const [secretCodeInput, setSecretCodeInput] = useState('');
  const [error, setError] = useState('');

  const isOwner = currentUser && currentUser.googleId === confession.userId;
  const anonId = confession.userId ? confession.userId.slice(-4).toUpperCase() : 'XXXX';

  const vibeEmoji = {
    crush: '❤️',
    study: '📚',
    funny: '🤣',
    secret: '🤫',
  };
  const vibeIcon = vibeEmoji[confession.vibe] || '💬';

  // Calculate time ago
  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return "Just now";
  }

  const handleReaction = async (reaction) => {
    try {
      const res = await axios.post(`/confession/${confession._id}/react`, { reaction });
      onConfessionUpdated(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = async () => {
    setError('');
    try {
      const res = await axios.put(`/confession/${confession._id}`,
        { text: editText, secretCode: secretCodeInput },
        { withCredentials: true }
      );
      onConfessionUpdated(res.data);
      setShowEdit(false);
      setSecretCodeInput('');
    } catch (err) {
      setError(err.response?.data?.error || 'Edit failed');
    }
  };

  const handleDelete = async () => {
    const code = prompt('Enter secret code to delete this confession:');
    if (!code) return;
    try {
      await axios.delete(`/confession/${confession._id}`, {
        data: { secretCode: code },
        withCredentials: true
      });
      onConfessionDeleted(confession._id);
      setIsDeleting(false);
      setSecretCodeInput('');
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleSave = async () => {
    try {
      const res = await axios.post(`/confession/${confession._id}/save`, {}, { withCredentials: true });
      alert("Confession saved/unsaved to your collection! 🔖");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="confession-card">
      <div className="card-top">
        <div>
          <h4 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.2em' }}>
              {confession.authorName ? '👤' : '🎭'}
            </span>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: 'bold' }}>
                {confession.authorName ? confession.authorName : (confession.authorPseudonym || "Anonymous Soul")}
              </span>
              {confession.authorName && (
                <span style={{ fontSize: '0.8em', color: '#888' }}>
                  (aka {confession.authorPseudonym})
                </span>
              )}
            </div>
          </h4>
          <div className="card-meta">
            {timeAgo(confession.createdAt)}
          </div>
        </div>
        <div className="active-badge">Active</div>
      </div>

      <div className="card-body">
        <p className="confession-text">{confession.text}</p>
      </div>

      {!showEdit && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
          <div className="reactions" style={{ display: 'flex', gap: '10px' }}>
            <button className="reaction-btn" onClick={() => handleReaction('like')} style={{ background: 'none', border: '1px solid #333', borderRadius: '20px', padding: '5px 10px', color: '#ccc' }}>
              👍 {confession.reactions?.like || 0}
            </button>
            <button className="reaction-btn" onClick={() => handleReaction('love')} style={{ background: 'none', border: '1px solid #333', borderRadius: '20px', padding: '5px 10px', color: '#ccc' }}>
              ❤️ {confession.reactions?.love || 0}
            </button>
            <button className="reaction-btn" onClick={() => handleReaction('laugh')} style={{ background: 'none', border: '1px solid #333', borderRadius: '20px', padding: '5px 10px', color: '#ccc' }}>
              🤣 {confession.reactions?.laugh || 0}
            </button>
            <button onClick={handleSave} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px' }}>
              🔖
            </button>
          </div>

          <span style={{
            fontSize: '12px',
            padding: '4px 12px',
            borderRadius: '20px',
            background: '#333',
            color: '#aaa',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            {vibeIcon} {confession.vibe.charAt(0).toUpperCase() + confession.vibe.slice(1)}
          </span>
        </div>
      )}

      {isOwner && !showEdit && (
        <div className="card-actions" style={{ marginTop: '10px', borderTop: '1px solid #333', paddingTop: '10px' }}>
          <button className="edit-btn" onClick={() => setShowEdit(true)} style={{ background: 'none', border: 'none', color: '#007bff', marginRight: '10px', cursor: 'pointer' }}>Edit</button>
          <button className="delete-btn" onClick={handleDelete} style={{ background: 'none', border: 'none', color: '#ff4d4d', cursor: 'pointer' }}>Delete</button>
        </div>
      )}

      {showEdit && (
        <div className="edit-section">
          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            rows="2"
            className="edit-textarea"
          />
          <input
            type="password"
            value={secretCodeInput}
            onChange={(e) => setSecretCodeInput(e.target.value)}
            placeholder="Secret code"
            className="edit-input"
          />
          <button className="save-btn" onClick={handleEdit}>Save</button>
          <button className="cancel-btn" onClick={() => setShowEdit(false)}>Cancel</button>
          {error && <p className="error-text">{error}</p>}
        </div>
      )}
    </div>
  );
};

export default ConfessionCard;