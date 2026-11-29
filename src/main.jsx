import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'boxicons/css/boxicons.min.css';
import './styles/styles.css';
import { App } from './App';
import RemoveBadge from './components/RemoveBadge';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <RemoveBadge />
  </StrictMode>
);
