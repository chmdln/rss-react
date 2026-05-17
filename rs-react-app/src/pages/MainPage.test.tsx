import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import MainPage from './MainPage';
import { searchMovies } from '../services/api';
import { mockMovies } from '../__tests__/mocks';

vi.mock('../services/api', () => ({
  searchMovies: vi.fn(),
}));

const mockSearchMovies = searchMovies as ReturnType<typeof vi.fn>;

describe('Main Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockSearchMovies.mockResolvedValue({ movies: mockMovies });
  });

  describe('User Interactions tests 2', () => {
    it('updates input value when user types', async () => {
      const user = userEvent.setup();
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      )
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, 'beyond');
      expect(input).toHaveValue('beyond');
    });

    it('saves search term to localStorage when search button is clicked', async () => {
      const user = userEvent.setup();
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
          </MemoryRouter>
      )

      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, 'Nemesis');
      await user.click(screen.getByRole('button', { name: /search/i }));
      expect(localStorage.getItem('searchTerm')).toBe('Nemesis');
    });

    it('trims whitespace from search input before saving to localStorage', async () => {
      const user = userEvent.setup();
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
          </MemoryRouter>
      )

      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, '  Interstellar  ');
      await user.click(screen.getByRole('button', { name: /search/i }));
      expect(localStorage.getItem('searchTerm')).toBe('Interstellar');
    });

    it('calls searchMovies with trimmed search term when search button is clicked', async () => {
      const user = userEvent.setup();
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      )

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
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      )
      await waitFor(() =>
        expect(screen.getByRole('textbox')).toHaveValue('Star trek')
      );
    });


    it('calls searchMovies with the saved localStorage term on mount', async () => {
      localStorage.setItem('searchTerm', 'The Wrath of Khan');
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      )
      await waitFor(() =>
        expect(mockSearchMovies).toHaveBeenCalledWith('The Wrath of Khan')
      );
    });

    it('shows empty input on mount when localStorage has no saved term', async () => {
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      )
      await waitFor(() => expect(screen.getByRole('textbox')).toHaveValue(''));
    });

    it('overwrites existing localStorage value when new search is performed', async () => {
      localStorage.setItem('searchTerm', 'OldTerm');
      const user = userEvent.setup();
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      )

      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, 'NewTerm');
      await user.click(screen.getByRole('button', { name: /search/i }));
      expect(localStorage.getItem('searchTerm')).toBe('NewTerm');
    });
  });

  describe('Results and loader rendering', () => {
    it('renders the correct number of movie cards after fetch', async () => {
      mockSearchMovies.mockResolvedValue({ movies: mockMovies });
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      )
      await waitFor(() =>
        expect(screen.getAllByRole('heading')).toHaveLength(mockMovies.length)
      );
    });

    it('displays "no results" message when API returns empty array', async () => {
      mockSearchMovies.mockResolvedValue({ movies: [] });
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      )
      await screen.findByText('No results found.');
    });

    it('shows loader while data is being fetched', async () => {
      mockSearchMovies.mockReturnValue(new Promise(() => {}));
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      )
      expect(screen.getByText('Loading data')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('displays error message when API call fails', async () => {
      mockSearchMovies.mockRejectedValue(new Error('Network error'));
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      )
      // await screen.findByText('Failed to fetch data. Please, try again.');
      await screen.findByText('Network error');
    });

    it('displays error message on 4xx API response', async () => {
      mockSearchMovies.mockRejectedValue(new Error('404'));
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      )
      await screen.findByText('404');
    });

    it('displays error message on 5xx API response', async () => {
      mockSearchMovies.mockRejectedValue(new Error('500'));
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      )
      await screen.findByText('500');
    });

    it('does not show movie cards when an error occurs', async () => {
      mockSearchMovies.mockRejectedValue(new Error('Network error'));
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      );
      await screen.findByText('Network error');
      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    });
  });

  describe('Integration Tests', () => {
    it('makes initial API call on component mount', async () => {
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      );
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
    });

    it('calls API with empty string when no localStorage term exists on mount', async () => {
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      );
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledWith(''));
    });

    it('handles search term from localStorage on initial load', async () => {
      localStorage.setItem('searchTerm', 'Wrath of Khan');
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      );
      await waitFor(() =>
        expect(mockSearchMovies).toHaveBeenCalledWith('Wrath of Khan')
      );
    });

    it('shows loader during API call then hides it after response', async () => {
      let resolveSearch!: (value: unknown) => void;
      mockSearchMovies.mockReturnValue(
        new Promise((resolve) => {
          resolveSearch = resolve;
        })
      );
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      );
      expect(screen.getByText('Loading data')).toBeInTheDocument();
      resolveSearch({ movies: mockMovies });
      await waitFor(() =>
        expect(screen.queryByText('Loading data')).not.toBeInTheDocument()
      );
    });
  });

  describe('API Integration Tests', () => {
    it('calls API with correct parameters when search is performed', async () => {
      const user = userEvent.setup();
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      );
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, 'Deep Space Nine');
      await user.click(screen.getByRole('button', { name: /search/i }));
      await waitFor(() =>
        expect(mockSearchMovies).toHaveBeenLastCalledWith('Deep Space Nine')
      );
    });

    it('renders movie cards on successful API response', async () => {
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      );
      await screen.findByText('Title: Star Trek: Section 31');
    });

    it('renders correct number of cards on successful API response', async () => {
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      );
      await waitFor(() =>
        expect(screen.getAllByRole('heading')).toHaveLength(mockMovies.length)
      );
    });

    it('displays error message on failed API response', async () => {
      mockSearchMovies.mockRejectedValue(new Error('Network error'));
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      );
      await screen.findByText('Network error');
    });

    it('does not render movie cards on failed API response', async () => {
      mockSearchMovies.mockRejectedValue(new Error('Network error'));
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      );
      await screen.findByText('Network error');
      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    });

    it('displays no results message when API returns empty array', async () => {
      mockSearchMovies.mockResolvedValue({ movies: [] });
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      );
      await screen.findByText('No results found.');
    });

    it('recovers from error state on subsequent successful search', async () => {
      const user = userEvent.setup();
      mockSearchMovies.mockRejectedValueOnce(new Error('Network error'));
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      );
      await screen.findByText('Network error');
      mockSearchMovies.mockResolvedValue({ movies: mockMovies });
      await user.click(screen.getByRole('button', { name: /search/i }));
      await screen.findByText('Title: Star Trek: Section 31');
      expect(
        screen.queryByText('Network error')
      ).not.toBeInTheDocument();
    });
  });

  describe('State Management Tests', () => {
    it('updates displayed movies when API returns new results', async () => {
      const user = userEvent.setup();
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      );
      await screen.findByText('Title: Star Trek: Section 31');
      const newMovies = [
        {
          uid: '3',
          title: 'Star Trek: Nemesis',
          mainDirector: { name: 'Stuart Baird' },
          usReleaseDate: '2002-12-13',
        },
      ];
      mockSearchMovies.mockResolvedValue({ movies: newMovies });
      await user.click(screen.getByRole('button', { name: /search/i }));
      await screen.findByText('Title: Star Trek: Nemesis');
      expect(
        screen.queryByText('Title: Star Trek: Section 31')
      ).not.toBeInTheDocument();
    });

    it('manages search term state correctly after user types', async () => {
      const user = userEvent.setup();
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      );
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, 'Voyager');
      expect(input).toHaveValue('Voyager');
    });

    it('clears error state when new search is initiated', async () => {
      const user = userEvent.setup();
      mockSearchMovies.mockRejectedValueOnce(new Error('Network error'));
      const setTestError = vi.fn();
      const testError = false;
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <MainPage testError={testError} setTestError={setTestError} />
        </MemoryRouter>
      );
      await screen.findByText('Network error');
      mockSearchMovies.mockResolvedValue({ movies: [] });
      await user.click(screen.getByRole('button', { name: /search/i }));
      await waitFor(() =>
        expect(
          screen.queryByText('Network error')
        ).not.toBeInTheDocument()
      );
    });
  });
});
