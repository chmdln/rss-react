import { Link } from 'react-router-dom';
import './Header.css';

type Props = {
  children: React.ReactNode;
};

export default function Header({ children }: Props) {
  return (
    <div className="header">
      {children}
      <Link to="/about" className="about-link">
        {' '}
        About{' '}
      </Link>
    </div>
  );
}
