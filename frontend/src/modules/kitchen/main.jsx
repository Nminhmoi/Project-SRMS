import React from 'react';
import {createRoot} from 'react-dom/client';
import KitchenModule from './KitchenModule.jsx';
import '../../styles/srms-ui.css';
createRoot(document.getElementById('root')).render(<React.StrictMode><KitchenModule/></React.StrictMode>);
