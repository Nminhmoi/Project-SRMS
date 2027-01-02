import React from 'react';
import { createRoot } from 'react-dom/client';
import CashierModule from './CashierModule.jsx';
import '../../styles/srms-ui.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <CashierModule />
  </React.StrictMode>,
);
