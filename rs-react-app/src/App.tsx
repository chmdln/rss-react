import { Routes, Route } from 'react-router-dom';
import ErrorBoundary from './components/error/ErrorBoundary';
import MainPage from './pages/MainPage';
import AboutPage from './pages/AboutPage';
import NotFoundPage from './pages/NotFoundPage';
// import './App.css';

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={<MainPage />}>
          {/* Feature 2: detail outlet */}
          {/* <Route path="details/:id" element={<DetailPage />} /> */}
        </Route>
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ErrorBoundary>
  );
}