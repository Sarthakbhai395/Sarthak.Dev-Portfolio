import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { store } from '@/store';
import { MotionProvider } from '@/context/MotionContext';
import App from './App';
import '@/styles/index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
      <Provider store={store}>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <MotionProvider>
            <App />
          </MotionProvider>
        </BrowserRouter>
      </Provider>
    </HelmetProvider>
  </StrictMode>
);

