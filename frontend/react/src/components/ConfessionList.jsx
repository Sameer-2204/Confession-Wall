import React from 'react';
import ConfessionCard from './ConfessionCard';

const ConfessionList = ({ confessions, currentUser, onConfessionUpdated, onConfessionDeleted }) => {
  return (
    <div>
      {confessions.map(confession => (
        <ConfessionCard
          key={confession._id}
          confession={confession}
          currentUser={currentUser}
          onConfessionUpdated={onConfessionUpdated}
          onConfessionDeleted={onConfessionDeleted}
        />
      ))}
    </div>
  );
};

export default ConfessionList;