import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { init, restoreInitData } from '@telegram-apps/sdk-react';
import App from './App';

try {
  init();
  restoreInitData();
} catch {
  console.warn('Telegram SDK initialization failed — running outside Telegram context');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
