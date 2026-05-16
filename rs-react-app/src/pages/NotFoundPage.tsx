import { Link } from 'react-router-dom'; 
import NavButton from '../components/buttons/NavButton'; 
import './NotFoundPage.css'; 

export default function NotFoundPage() {
    const buttonName = "Back to Main"; 
    
    return (
        <div className="not-found-page">
            <div className="not-found-content">404 Page Not Found</div>
            <Link to="/">
                <NavButton name={buttonName}/>
            </Link>
        </div>
    );
}