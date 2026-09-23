import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { sounds } from './audio/sound';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Mobile browsers start audio "suspended" => wake it up on the first touch (no background music)
const unlock = () => {
  sounds.unlock();
  window.removeEventListener('pointerdown', unlock);
  window.removeEventListener('keydown', unlock);
};
window.addEventListener('pointerdown', unlock, { passive: true });
window.addEventListener('keydown', unlock);
