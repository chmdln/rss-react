import { useState, useEffect } from 'react';
import { useSearchParams, Outlet, useNavigate } from 'react-router-dom';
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
};

type Props = {
  testError: boolean;
  setTestError: (value: boolean) => void;
};

export default function MainPage({ testError, setTestError }: Props) {
  const [storedTerm, setStoredTerm] = useLocalStorage<string>('searchTerm', '');
  const [searchTerm, setSearchTerm] = useState<string>(storedTerm);
  const [data, setData] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [totalPages, setTotalPages] = useState<number>(0);
  const navigate = useNavigate();

  const PAGE_SIZE = 6;
  const currentPage = Number(searchParams.get('page'));
  const currentMovieId = searchParams.get('details');
  const isDetailsOpen = Boolean(currentMovieId);

  useEffect(() => {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        params.delete('details');

        if (!params.get('page')) {
          params.set('page', '1');
        }
        return params;
      },
      { replace: true }
    );

    fetchData(searchTerm);
  }, []);

  async function fetchData(searchTerm: string) {
    try {
      setLoading(true);
      setError(null);
      const data = await searchMovies(searchTerm);
      setData(data.movies);
      setSearchParams({ page: '1' });
      setTotalPages(Math.ceil(data.movies.length / PAGE_SIZE));
    } catch (error) {
      setError(error.message || 'Failed to fetch data. Please, try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch() {
    const trimmed = searchTerm.trim();
    setStoredTerm(trimmed);
    setSearchTerm(trimmed);
    setTestError(false);
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        params.delete('details');
        return params;
      }
    );
    await fetchData(searchTerm);
  }

  function handleInputChange(value: string) {
    setSearchTerm(value);
  }

  function handlePrevButton() {
    const prevPage = currentPage > 1 ? currentPage - 1 : 1;
    setSearchParams({ page: String(prevPage) });
  }

  function handleNextButton() {
    if (currentPage >= totalPages) return;
    const nextPage = currentPage + 1; 
    setSearchParams({ page: String(nextPage) });
  }

  function handleOpenDetail(movieId: string) {
    navigate(`/?page=${currentPage}&details=${movieId}`);
  }

  function handleCloseDetail(currentPage: string) {
    navigate(`/?page=${currentPage}`);
  }

  const lastIndex = currentPage * PAGE_SIZE;
  const firstIndex = lastIndex - PAGE_SIZE;
  const currentMovies = data.slice(firstIndex, lastIndex);

  return (
    <>
      <Header>
        <Search
          searchTerm={searchTerm}
          onInputChange={handleInputChange}
          onClickSearch={handleSearch}
        />
      </Header>

      <div className={`main-layout ${isDetailsOpen ? 'split' : ''}`}>
        <div className="results-panel">
          {loading ? (
            <Loader />
          ) : error ? (
            <ErrorMessage message={error} />
          ) : (
            <>
              <CrashTest shouldCrash={testError} />
              {data.length === 0 ? (
                <div className="no-results-container">
                  <div className="no-results-message">No results found.</div>
                </div>
              ) : (
                <MovieList
                  data={currentMovies}
                  handleOpenDetail={handleOpenDetail}
                />
              )}
            </>
          )}
          <Pagination
            totalPages={totalPages}
            currentPage={currentPage}
            handlePrevButton={handlePrevButton}
            handleNextButton={handleNextButton}
          />
          <ErrorButton onClickError={() => setTestError(true)} />
        </div>

        {isDetailsOpen && (
          <div className="details-panel" onClick={(e) => e.stopPropagation()}>
            <Outlet context={{ handleCloseDetail, currentPage }} />
          </div>
        )}
      </div>
    </>
  );
}
