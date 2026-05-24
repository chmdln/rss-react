import { Link } from 'react-router-dom';
import NavButton from '../components/buttons/NavButton';
import RschoolLogo from '../assets/rs-school-logo.svg';
import './AboutPage.css';

export default function AboutPage() {
  const buttonName = 'Back to Main';

  return (
    <div className="about-page">
      <div className="about-content">
        <div className="about-header">About</div>
        <div>
          Hi there 👋! I&apos;m Tatyana and I&apos;m a software developer.
        </div>
        <div>I enjoy creating clean and beautiful web applications.</div>
        <br></br>
        <a
          href="https://rs.school/courses/reactjs"
          target="_blank"
          rel="noreferrer"
        >
          <img
            src={RschoolLogo}
            alt="RS School logo"
            className="rs-school-logo"
          />
        </a>
      </div>
      <Link to="/">
        <NavButton name={buttonName} />
      </Link>
    </div>
  );
}
