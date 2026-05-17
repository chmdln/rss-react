import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

type MovieDetails = {
  uid: string;
  title: string;
  mainDirector: { name: string };
  usReleaseDate: string;
  // add more fields as your API returns them
};

export default function DetailsPage() {
  const [movieId, setMovieId] = useSearchParams(); 
  const [detail, setDetail] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const id = movieId.get('id'); 

  useEffect(() => {
    if (!id) return; 

    async function fetchDetail() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`https://stapi.co/api/v1/rest/movie?uid=${id}`);
        if (!res.ok) {
            throw new Error('Failed to fetch movie data.');
        }
        const data = await res.json();
        setDetail(data.movie);
      } catch(error) {
        setError(error.message || 'Failed to fetch movie data.');
      } finally {
        setLoading(false);
      }
    }

    fetchDetail();
  }, [movieId]);

  if (loading) return <p>Loading movie details...</p>;
  if (error) return <p>{error}</p>;
  if (!detail) return null;

  return (
    <div className="detail-content">
      <h2>{detail.title}</h2>
      <p><strong>Director:</strong> {detail.mainDirector?.name}</p>
      <p><strong>Release date:</strong> {detail.usReleaseDate}</p>
      {/* add more details */}
    </div>
  );
}