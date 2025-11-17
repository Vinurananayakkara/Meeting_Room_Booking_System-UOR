import React from 'react';
import { Link } from 'react-router-dom';
import './WaveButton.css';

const WaveButton = ({ to, onClick, children, className = '', as = 'link', type = 'button' }) => {
  const baseClass = 'wave-btn';
  const classes = `${baseClass} ${className}`.trim();

  if (as === 'button') {
    return (
      <button onClick={onClick} className={classes} type={type}>
        {children}
      </button>
    );
  }

  // default: Link
  return (
    <Link to={to} onClick={onClick} className={classes}>
      {children}
    </Link>
  );
};

export default WaveButton;
