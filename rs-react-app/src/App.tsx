import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import ErrorBoundary from './components/error/ErrorBoundary';
import MainPage from './pages/MainPage';
import DetailsPage from './pages/DetailsPage';
import AboutPage from './pages/AboutPage';
import NotFoundPage from './pages/NotFoundPage';
import { useTheme } from './context/themeContext'; 
import lightThemeIcon from './assets/light-theme.svg'; 
import darkThemeIcon from './assets/dark-theme.svg';
import './App.css'; 


export default function App() {
  const [testError, setTestError] = useState(false);
  const { theme, toggleTheme } = useTheme(); 

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <ErrorBoundary key={testError ? 'error' : 'ok'}>
      <button 
        onClick={toggleTheme} 
        className={`toggle-theme-btn ${theme === 'dark' ? 'dark' : ''}`}
      >
          <img src={theme === 'light' 
            ? lightThemeIcon 
            : darkThemeIcon} 
            alt="Theme icon" 
            className={`theme-icon ${theme === 'dark' ? 'dark' : ''}`}
          />
      </button>
      <Routes>
        <Route
          path="/"
          element={
            <MainPage testError={testError} setTestError={setTestError} />
          }
        >
          <Route path="/" element={<DetailsPage />} />
        </Route>
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ErrorBoundary>
  );
}
