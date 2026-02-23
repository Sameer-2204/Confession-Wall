import React, { useState } from 'react';
import axios from 'axios';

const ConfessionForm = ({ onConfessionCreated }) => {
  const [text, setText] = useState('');
  const [secretCode, setSecretCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post('/confession', { text, secretCode }, { withCredentials: true });
      onConfessionCreated(res.data);
      setText('');
      setSecretCode('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to post confession');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: '2rem' }}>
      <h3>Post an Anonymous Confession</h3>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Your confession..."
        required
        rows="3"
        style={{ width: '100%', padding: '0.5rem' }}
      />
      <input
        type="password"
        value={secretCode}
        onChange={(e) => setSecretCode(e.target.value)}
        placeholder="Secret code (min 4 chars)"
        minLength="4"
        required
        style={{ width: '100%', padding: '0.5rem', marginTop: '0.5rem' }}
      />
      <button type="submit" style={{ marginTop: '0.5rem' }}>Post</button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </form>
  );
};

export default ConfessionForm;