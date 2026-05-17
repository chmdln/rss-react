import { Component } from 'react';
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

export default class MovieList extends Component<Props> {
  render() {
    return (
      <div id="movie-list">
        {this.props.data.map((movie) => {
          return (
            <MovieCard
              key={movie.uid}
              {...movie}
              handleOpenDetail={() => this.props.handleOpenDetail(movie.uid)}
            />
          );
        })}
      </div>
    );
  }
}
