import { useState, useEffect } from 'react';  
// import { useSearchParams } from 'react-router-dom';
import Search from '../components/search/Search';
import MovieList from '../components/results/MovieList';
import Loader from '../components/loader/Loader';
import ErrorMessage from '../components/error/ErrorMessage';
import ErrorButton from '../components/error/ErrorButton';
// import ErrorBoundary from '../components/error/ErrorBoundary';
import CrashTest from '../components/error/CrashTest';
import { searchMovies } from '../services/api';
import useLocalStorage from '../hooks/useLocalStorage';
import './MainPage.css';


type Movie = {
  uid: string; 
  title: string;
  mainDirector: {
    name: string;
  };
  usReleaseDate: string;
}

// type State = {
//   searchTerm: string; 
//   data: Movie[]; 
//   loading: boolean; 
//   error: string | null; 
//   testError: boolean; 
// }

type Props = {
  testError: boolean;
  setTestError: (value: boolean) => void;
}

export default function MainPage({ testError, setTestError }: Props) { 
  const [storedTerm, setStoredTerm] = useLocalStorage<string>('searchTerm', ''); 
  const [searchTerm, setSearchTerm] = useState<string>(storedTerm);
  // const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);


  useEffect(() => {  
    fetchData(searchTerm);
  }, []);

  async function fetchData(searchTerm: string) {
    try {
      setLoading(true);
      setError(null);
      const data = await searchMovies(searchTerm);
      setData(data.movies || []);
    } catch (error) {
      setError('Failed to fetch data. Please, try again.');
    } finally {
      setLoading(false); 
    }
  };

  async function handleSearch() {
    const trimmed = searchTerm.trim();
    setStoredTerm(trimmed);
    setSearchTerm(trimmed)
    setTestError(false);
    await fetchData(searchTerm); 
  }

  function handleInputChange(value: string) {
    setSearchTerm(value);
  };

  // const handleError = () => {
  //   setTestError(true); 
  // }

  return (
    <>
      <Search 
        searchTerm={searchTerm}
        onInputChange={handleInputChange}
        onClickSearch={handleSearch}
      />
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
              <MovieList data={data} />
              )
            }
          </>
        )}
      <ErrorButton onClickError={() => setTestError(true)} />
    </>
  );
}