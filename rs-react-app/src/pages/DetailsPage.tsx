import { useEffect, useState } from 'react';
import { useSearchParams, useOutletContext } from 'react-router-dom';
import { useTheme } from '../context/themeContext'; 
import './DetailsPage.css';

type Person = {
  name: string;
};

type MovieDetails = {
  uid: string;
  title: string;
  mainDirector: Person;
  usReleaseDate: string;
  screenplayAuthors: Person[];
  storyAuthors: Person[];
  directors: Person[];
  producers: Person[];
  performers: Person[];
  characters: Person[];
};

type ContextType = {
  handleCloseDetail: (page: string) => void;
  currentPage: string;
};

export default function DetailsPage() {
  const [detail, setDetail] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [id] = useSearchParams();
  const { handleCloseDetail, currentPage } = useOutletContext<ContextType>();
  const { theme } = useTheme();
  const movieId = id.get('details');

  useEffect(() => {
    if (!movieId) return;

    async function fetchDetail() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(
          `https://stapi.co/api/v1/rest/movie?uid=${movieId}`
        );
        if (!res.ok) {
          throw new Error('Failed to fetch movie data.');
        }
        const data = await res.json();
        setDetail(data.movie);
      } catch (error) {
        setError(error.message || 'Failed to fetch movie data.');
      } finally {
        setLoading(false);
      }
    }

    fetchDetail();
  }, [movieId]);

  if (loading) {
    return (
      <p className="details-loader">Loading movie details</p>
    )
  }

  if (error) return <p>{error}</p>;
  if (!detail) return null;

  const screenplayAuthors =
    detail.screenplayAuthors.map((author) => author.name).join(', ') ||
    'Unknown';

  const storyAuthors =
    detail.storyAuthors.map((author) => author.name).join(', ') || 'Unknown';

  const directors =
    detail.directors.map((dir) => dir.name).join(', ') || 'Unknown';

  const producers =
    detail.producers.map((producer) => producer.name).join(', ') || 'Unknown';

  const performers =
    detail.performers.map((perf) => perf.name).join(', ') || 'Unknown';

  const characters =
    detail.characters.map((char) => char.name).join(', ') || 'Unknown';

  return (
    <div className={`details-content ${theme === 'dark' ? 'dark' : ''}`}>
      <button
        className="close-btn"
        onClick={() => handleCloseDetail(currentPage)}
      >
        ✕
      </button>
      <h2>Title: {detail.title}</h2>
      <p>
        <strong>Director:</strong> {detail.mainDirector?.name}
      </p>
      <p>
        <strong>Release date:</strong> {detail.usReleaseDate}
      </p>
      <p>
        <strong>Screenplay by:</strong> {screenplayAuthors}
      </p>
      <p>
        <strong>Story by:</strong> {storyAuthors}
      </p>
      <p>
        <strong>Directors:</strong> {directors}
      </p>
      <p>
        <strong>Producers:</strong> {producers}
      </p>
      <p>
        <strong>Actors:</strong> {performers}
      </p>
      <p>
        <strong>Characters:</strong> {characters}
      </p>
    </div>
  );
}
