import MovieCard from './MovieCard';
import './MovieList.css';

type Movie = {
  uid: string;
  title: string;
  mainDirector: {
    name: string;
  };
  usReleaseDate: string;
};

type Props = {
  data: Movie[];
  handleOpenDetail: (id: string) => void;
};

export default function MovieList({ data, handleOpenDetail }: Props) {
  return (
    <div id="movie-list">
      {data.map((movie, index) => {
        return (
          <MovieCard
            key={movie.uid}
            {...movie}
            handleOpenDetail={() => handleOpenDetail(movie.uid)}
            last={index === data.length - 1}
          />
        );
      })}
    </div>
  );
}
