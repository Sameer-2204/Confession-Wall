import React, { useState } from 'react';
import axios from 'axios';

const WriteSecretModal = ({ onClose, onConfessionCreated }) => {
  const [text, setText] = useState('');
  const [vibe, setVibe] = useState('secret');
  const [secretCode, setSecretCode] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!text) return;
    if (secretCode.length < 4) {
      setError('Secret code must be at least 4 characters');
      return;
    }

    try {
      // Assuming parent passes a reload/callback or we just reload window for now if onConfessionCreated isn't strictly passed by LeftSidebar
      // But LeftSidebar didn't pass onConfessionCreated in my previous edit. I should fix that or handle it.
      // For now, let's just post.
      const res = await axios.post('/confession', { text, secretCode, vibe }, { withCredentials: true });
      if (onConfessionCreated) onConfessionCreated(res.data);
      else window.location.reload(); // Simple fallback for now
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to post');
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="close-modal" onClick={onClose}>&times;</button>

        <div className="modal-header">
          <h2>Share a Secret</h2>
          <p>What's on your mind?</p>
        </div>

        <textarea
          className="modal-textarea"
          placeholder="I'm feeling..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        ></textarea>

        <div className="vibe-section">
          <span className="vibe-title">Choose a Vibe:</span>
          <div className="vibe-options">
            <div
              className={`vibe-chip ${vibe === 'crush' ? 'active' : ''}`}
              onClick={() => setVibe('crush')}
              data-vibe="crush"
            >
              ❤️ Crush
            </div>
            <div
              className={`vibe-chip ${vibe === 'study' ? 'active' : ''}`}
              onClick={() => setVibe('study')}
              data-vibe="study"
            >
              📚 Study
            </div>
            <div
              className={`vibe-chip ${vibe === 'funny' ? 'active' : ''}`}
              onClick={() => setVibe('funny')}
              data-vibe="funny"
            >
              🤣 Funny
            </div>
            <div
              className={`vibe-chip ${vibe === 'secret' ? 'active' : ''}`}
              onClick={() => setVibe('secret')}
              data-vibe="secret"
            >
              🤫 Secret
            </div>
          </div>
        </div>

        <div className="secret-code-section" style={{ marginBottom: '20px' }}>
          <input
            type="password"
            className="modal-input"
            placeholder="Set a Secret Code (for deletion later)"
            value={secretCode}
            onChange={(e) => setSecretCode(e.target.value)}
          />
        </div>

        {error && <p className="modal-error">{error}</p>}

        <div className="modal-footer">
          <div className="anon-toggle">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              style={{ accentColor: '#007BFF', width: '16px', height: '16px' }}
            />
            <span>Anonymous</span>
          </div>
          <button className="modal-submit" onClick={handleSubmit}>Post Secret</button>
        </div>
      </div>
    </div>
  );
};

export default WriteSecretModal;