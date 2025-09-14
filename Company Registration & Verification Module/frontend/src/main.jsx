import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './firebaseClient'; // initialize firebase client SDK for OTP flows

createRoot(document.getElementById('root')).render(<App />);
