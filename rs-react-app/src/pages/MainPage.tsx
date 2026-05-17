import { useState, useEffect } from 'react';  
import { useSearchParams, Link, Outlet } from 'react-router-dom';
import Search from '../components/search/Search';
import MovieList from '../components/results/MovieList';
import Loader from '../components/loader/Loader';
import ErrorMessage from '../components/error/ErrorMessage';
import ErrorButton from '../components/error/ErrorButton';
import CrashTest from '../components/error/CrashTest';
import { searchMovies } from '../services/api';
import useLocalStorage from '../hooks/useLocalStorage';
import Pagination from '../components/pagination/Pagination';
import Header from '../components/header/Header'; 
import './MainPage.css';


type Movie = {
  uid: string; 
  title: string;
  mainDirector: {
    name: string;
  };
  usReleaseDate: string;
}


type Props = {
  testError: boolean;
  setTestError: (value: boolean) => void;
}

export default function MainPage({ testError, setTestError }: Props) { 
  const [storedTerm, setStoredTerm] = useLocalStorage<string>('searchTerm', ''); 
  const [searchTerm, setSearchTerm] = useState<string>(storedTerm);
  const [data, setData] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [totalPages, setTotalPages] = useState<number>(0); 

  const PAGE_SIZE = 6; 
  const currentPage = Number(searchParams.get('page')); 

  useEffect(() => {
    if (!searchParams.get('page')) {
      setSearchParams(
        { page: '1' },
        { replace: true }
      );
    }
  
    fetchData(searchTerm);
  }, []);


  async function fetchData(searchTerm: string) {
    try {
      setLoading(true);
      setError(null);
      const data = await searchMovies(searchTerm); 
      setData(data.movies); 
      setSearchParams({ page: '1' })
      setTotalPages(Math.ceil(data.movies.length / PAGE_SIZE)); 

    } catch (error) {
      setError('Failed to fetch data. Please, try again.');
    } finally {
      setLoading(false); 
    }
  };

  async function handleSearch() {
    const trimmed = searchTerm.trim();
    setStoredTerm(trimmed);
    setSearchTerm(trimmed); 
    setTestError(false);
    await fetchData(searchTerm); 
  }

  function handleInputChange(value: string) {
    setSearchTerm(value);
  };

  function handlePrevButton() { 
    const prevPage = currentPage > 1 ? currentPage - 1 : 1; 
    setSearchParams({ page: String(prevPage) })
  }

  function handleNextButton() { 
    const nextPage = currentPage < totalPages ? currentPage + 1 : totalPages; 
    setSearchParams({ page: String(nextPage) })
  }

  const lastIndex = currentPage * PAGE_SIZE;
  const firstIndex = lastIndex - PAGE_SIZE;
  const currentMovies = data.slice(
    firstIndex,
    lastIndex
  );


  return (
    <>
      <Header>
        <Search 
          searchTerm={searchTerm}
          onInputChange={handleInputChange}
          onClickSearch={handleSearch}
        />
      </Header>
      
      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <>
          <CrashTest shouldCrash={testError} />
          {data.length === 0 ? (
              <div className="no-results-container">
                <div className='no-results-message'>No results found.</div>
              </div>
            ) : (
            <MovieList data={currentMovies} />
            )
          }
        </>
      )}
      <Pagination 
        totalPages={totalPages} 
        currentPage={currentPage} 
        handlePrevButton={handlePrevButton}
        handleNextButton={handleNextButton}
      />
      <Outlet />
      <ErrorButton onClickError={() => setTestError(true)} />
    </>
  );
}