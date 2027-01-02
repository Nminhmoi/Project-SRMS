import React from 'react';
import { createRoot } from 'react-dom/client';
import WebPortalModule from './WebPortalModule.jsx';
import '../../styles/srms-ui.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <WebPortalModule />
  </React.StrictMode>,
);
