import React from 'react';
import ReactDOM from 'react-dom/client';
import '@mantine/core/styles.css';
import './components/GlobalStyles/GlobalStyles.scss';
import App from './App';
import reportWebVitals from './reportWebVitals';
import './i18n';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);

root.render(
  <App />
);

reportWebVitals();
