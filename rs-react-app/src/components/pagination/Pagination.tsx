import { Link } from 'react-router-dom'; 
import './Pagination.css'
import chevronLeft from '../../assets/chevron-left.svg'; 
import chevronRight from '../../assets/chevron-right.svg'; 


type Props = {
    totalPages: number;
    currentPage: number; 
    handlePrevButton: () => void; 
    handleNextButton: () => void; 
};

export default function Pagination({ 
    totalPages, 
    currentPage, 
    handlePrevButton, 
    handleNextButton 
}: Props) {
    const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
    
    return (
        <div className="pagination-container">
            <button 
                className="pagination-button pagination-prev"
                onClick={handlePrevButton}
            >
                <img src={chevronLeft} className="chevron-left" alt="Left chevron" />
            </button>
            {pages.map((page) => (
                <Link key={page} to={ `?page=${page}` }>
                    <button 
                        className={`pagination-button ${page === currentPage ? 'active' : ""}`}
                        key={page}>
                        {page}
                    </button>
                </ Link>
            ))}
            <button 
                className="pagination-button pagination-next"
                onClick={handleNextButton}
            >
                <img src={chevronRight} className="chevron-right" alt="Right chevron" />
            </button>
        </div>
    );
}