import { Link } from 'react-router-dom';
import { useTheme } from '../../context/themeContext'; 
import lightThemeIcon from '../../assets/light-theme.svg'; 
import darkThemeIcon from '../../assets/dark-theme.svg';
import './Header.css';

type Props = {
  children: React.ReactNode;
};

export default function Header({ children }: Props) {
  const { theme, toggleTheme } = useTheme(); 
  return (
    <div className="header">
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

      {children}

      <Link to="/about" className="about-link">
        About{' '}
      </Link>
    </div>
  );
}
