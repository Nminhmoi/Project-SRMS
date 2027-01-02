import React from 'react';
import { createRoot } from 'react-dom/client';
import CustomerOrderingModule from './modules/customer/CustomerOrderingModule.jsx';
import './styles/srms-ui.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <CustomerOrderingModule />
  </React.StrictMode>,
);
