import { createRoot } from 'react-dom/client';
import Framework7 from 'framework7/lite-bundle';
import Framework7React from 'framework7-react';
import 'framework7/css/bundle';
import './app/styles.css';
import { App } from './app/App';
import { requestPersistence } from './app/storage';

Framework7.use(Framework7React);
void requestPersistence();

createRoot(document.getElementById('app')!).render(<App />);
