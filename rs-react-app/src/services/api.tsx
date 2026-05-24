import { type Movie } from '../types'; 

const BASE_URL = 'https://stapi.co/api/v1/rest/movie/search?pageNumber=0';


export async function searchMovies(
  searchTerm: string
): Promise<{ movies: Movie[] }> {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      title: searchTerm,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch data');
  }

  return await response.json();
}
