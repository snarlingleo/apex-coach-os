import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import DialogHost from './components/ui/DialogHost';
import { applyTheme } from './utils/theme';
import './index.css';
import './ui.css';

applyTheme();
window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', applyTheme);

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
    <DialogHost />
  </ErrorBoundary>
);
