import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { searchMovies } from './services/api';

vi.mock('./services/api', () => ({
  searchMovies: vi.fn(),
}));

const mockSearchMovies = searchMovies as ReturnType<typeof vi.fn>;

const mockMovies = [
  {
    uid: '14',
    title: 'Section 31',
    mainDirector: { name: 'Olatunde Osunsanmi' },
    usReleaseDate: '2024-12-31',
  },
];

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockSearchMovies.mockResolvedValue({ movies: mockMovies });
  });

  describe('User Interactions tests 2', () => {
    it('updates input value when user types', async () => {
      const user = userEvent.setup();
      render(<App />);
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, 'beyond');
      expect(input).toHaveValue('beyond');
    });

    it('saves search term to localStorage when search button is clicked', async () => {
      const user = userEvent.setup();
      render(<App />);
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, 'Nemesis');
      await user.click(screen.getByRole('button', { name: /search/i }));
      expect(localStorage.getItem('searchTerm')).toBe('Nemesis');
    });

    it('trims whitespace from search input before saving to localStorage', async () => {
      const user = userEvent.setup();
      render(<App />);
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, '  Interstellar  ');
      await user.click(screen.getByRole('button', { name: /search/i }));
      expect(localStorage.getItem('searchTerm')).toBe('Interstellar');
    });

    it('calls searchMovies with trimmed search term when search button is clicked', async () => {
      const user = userEvent.setup();
      render(<App />);
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, '  The Spock  ');
      await user.click(screen.getByRole('button', { name: /search/i }));
      await waitFor(() =>
        expect(mockSearchMovies).toHaveBeenLastCalledWith('The Spock')
      );
    });
  });

  describe('LocalStorage Integration', () => {
    it('retrieves saved search term from localStorage on mount', async () => {
      localStorage.setItem('searchTerm', 'Star trek');
      render(<App />);
      await waitFor(() =>
        expect(screen.getByRole('textbox')).toHaveValue('Star trek')
      );
    });

    it('calls searchMovies with the saved localStorage term on mount', async () => {
      localStorage.setItem('searchTerm', 'The Wrath of Khan');
      render(<App />);
      await waitFor(() =>
        expect(mockSearchMovies).toHaveBeenCalledWith('The Wrath of Khan')
      );
    });

    it('shows empty input on mount when localStorage has no saved term', async () => {
      render(<App />);
      await waitFor(() =>
        expect(screen.getByRole('textbox')).toHaveValue('')
      );
    });

    it('overwrites existing localStorage value when new search is performed', async () => {
      localStorage.setItem('searchTerm', 'OldTerm');
      const user = userEvent.setup();
      render(<App />);
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, 'NewTerm');
      await user.click(screen.getByRole('button', { name: /search/i }));
      expect(localStorage.getItem('searchTerm')).toBe('NewTerm');
    });
  });
});