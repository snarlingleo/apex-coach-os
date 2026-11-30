import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';
import './ui.css';

const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    window.__updateSW = updateSW;
    window.dispatchEvent(new Event('sw-update'));
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
