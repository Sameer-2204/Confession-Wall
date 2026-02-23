import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import ConfessionForm from '../components/ConfessionForm';
import ConfessionList from '../components/ConfessionList';
import { AuthContext } from '../context/AuthContext';

const Home = () => {
  const [confessions, setConfessions] = useState([]);
  const { user } = useContext(AuthContext);

  const fetchConfessions = async () => {
    try {
      const res = await axios.get('/confession');
      setConfessions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchConfessions();
  }, []);

  const addConfession = (newConfession) => {
    setConfessions(prev => [newConfession, ...prev]);
  };

  const updateConfession = (updated) => {
    setConfessions(prev => prev.map(c => c._id === updated._id ? updated : c));
  };

  const deleteConfession = (id) => {
    setConfessions(prev => prev.filter(c => c._id !== id));
  };

  return (
    <div>
      {user && <ConfessionForm onConfessionCreated={addConfession} />}
      <ConfessionList 
        confessions={confessions} 
        currentUser={user}
        onConfessionUpdated={updateConfession}
        onConfessionDeleted={deleteConfession}
      />
    </div>
  );
};

export default Home;