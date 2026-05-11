import { render, screen } from '@testing-library/react';
import MovieList from './MovieList';

const mockMovies = [
  {
    uid: '1',
    title: 'Star Trek',
    mainDirector: { name: 'J.J. Abrams' },
    usReleaseDate: '2009-05-08',
  },
  {
    uid: '2',
    title: 'Star Trek: First Contact',
    mainDirector: { name: 'Jonathan Frakes' },
    usReleaseDate: '1996-11-22',
  },
  {
    uid: '3',
    title: 'Star Trek Generations',
    mainDirector: { name: 'David Carson' },
    usReleaseDate: '1994-11-18',
  },
];


describe('MovieList', () => {

  describe('Rendering', () => {
    it('renders the correct number of movie cards when data is provided', () => {
      render(<MovieList data={mockMovies} />);
      expect(screen.getAllByRole('heading')).toHaveLength(3);
    });

    it('renders empty array when data array is empty', () => {
      render(<MovieList data={[]} />);
      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    });
  });

  describe('Data Display', () => {
    it('correctly displays each movie title', () => {
      render(<MovieList data={mockMovies} />);
      expect(screen.getByText('Title: Star Trek')).toBeInTheDocument();
      expect(screen.getByText('Title: Star Trek: First Contact')).toBeInTheDocument();
      expect(screen.getByText('Title: Star Trek Generations')).toBeInTheDocument();
    });

    it('correctly displays each movie director', () => {
      render(<MovieList data={mockMovies} />);
      expect(screen.getByText('Director: J.J. Abrams')).toBeInTheDocument();
      expect(screen.getByText('Director: Jonathan Frakes')).toBeInTheDocument();
      expect(screen.getByText('Director: David Carson')).toBeInTheDocument();
    });

    it('correctly displays each movie release date', () => {
      render(<MovieList data={mockMovies} />);
      expect(screen.getByText('Release date: 2009-05-08')).toBeInTheDocument();
      expect(screen.getByText('Release date: 1996-11-22')).toBeInTheDocument();
      expect(screen.getByText('Release date: 1994-11-18')).toBeInTheDocument();
    });

    it('displays "Unknown director" when mainDirector name is missing', () => {
      const moviesWithMissingDirector = [
        {
          uid: '4',
          title: 'Mystery Film',
          mainDirector: { name: '' },
          usReleaseDate: '2020-12-31',
        },
      ];
      render(<MovieList data={moviesWithMissingDirector} />);
      expect(screen.getByText('Director: Unknown director')).toBeInTheDocument();
    });
  });
});