import React from 'react';
import { createRoot } from 'react-dom/client';
import AdminModule from './AdminModule.jsx';
import '../../styles/srms-ui.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode><AdminModule /></React.StrictMode>,
);
