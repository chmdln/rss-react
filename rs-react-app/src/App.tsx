import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import ErrorBoundary from './components/error/ErrorBoundary';
import MainPage from './pages/MainPage';
import AboutPage from './pages/AboutPage';
import NotFoundPage from './pages/NotFoundPage';
// import './App.css';

export default function App() {
  const [testError, setTestError] = useState(false);

  return (
    <ErrorBoundary key={testError ? 'error' : 'ok'}>
      <Routes>
        <Route path="/" element={<MainPage testError={testError} setTestError={setTestError} />}>
          {/* Feature 2: detail outlet */}
          {/* <Route path="details/:id" element={<DetailPage />} /> */}
        </Route>
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ErrorBoundary>
  );
}