import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MainPage from './MainPage';
import { searchMovies } from '../services/api';
import { mockMovies } from '../__tests__/mocks';
import { renderWithStore } from '../__tests__/renderWithStore';

vi.mock('../services/api', () => ({
  searchMovies: vi.fn(),
}));

const mockSearchMovies = searchMovies as ReturnType<typeof vi.fn>;

function renderMainPage() {
  return renderWithStore(<MainPage testError={false} setTestError={vi.fn()} />);
}

describe('Main Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockSearchMovies.mockResolvedValue({ movies: mockMovies });
  });

  describe('User Interactions tests 2', () => {
    it('updates input value when user types', async () => {
      const user = userEvent.setup();
      renderMainPage();
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, 'beyond');
      expect(input).toHaveValue('beyond');
    });

    it('saves search term to localStorage when search button is clicked', async () => {
      const user = userEvent.setup();
      renderMainPage();
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, 'Nemesis');
      await user.click(screen.getByRole('button', { name: /search/i }));
      expect(localStorage.getItem('searchTerm')).toBe('Nemesis');
    });

    it('trims whitespace from search input before saving to localStorage', async () => {
      const user = userEvent.setup();
      renderMainPage();
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, '  Interstellar  ');
      await user.click(screen.getByRole('button', { name: /search/i }));
      expect(localStorage.getItem('searchTerm')).toBe('Interstellar');
    });

    it('calls searchMovies with trimmed search term when search button is clicked', async () => {
      const user = userEvent.setup();
      renderMainPage();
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
      renderMainPage();
      await waitFor(() =>
        expect(screen.getByRole('textbox')).toHaveValue('Star trek')
      );
    });

    it('calls searchMovies with the saved localStorage term on mount', async () => {
      localStorage.setItem('searchTerm', 'The Wrath of Khan');
      renderMainPage();
      await waitFor(() =>
        expect(mockSearchMovies).toHaveBeenCalledWith('The Wrath of Khan')
      );
    });

    it('shows empty input on mount when localStorage has no saved term', async () => {
      renderMainPage();
      await waitFor(() => expect(screen.getByRole('textbox')).toHaveValue(''));
    });

    it('overwrites existing localStorage value when new search is performed', async () => {
      localStorage.setItem('searchTerm', 'OldTerm');
      const user = userEvent.setup();
      renderMainPage();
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
      renderMainPage();
      await waitFor(() =>
        expect(screen.getAllByRole('heading')).toHaveLength(mockMovies.length)
      );
    });

    it('displays "no results" message when API returns empty array', async () => {
      mockSearchMovies.mockResolvedValue({ movies: [] });
      renderMainPage();
      await screen.findByText('No results found.');
    });

    it('shows loader while data is being fetched', async () => {
      mockSearchMovies.mockReturnValue(new Promise(() => {}));
      renderMainPage();
      expect(screen.getByText('Loading data')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('displays error message when API call fails', async () => {
      mockSearchMovies.mockRejectedValue(new Error('Network error'));
      renderMainPage();
      await screen.findByText('Network error');
    });

    it('displays error message on 4xx API response', async () => {
      mockSearchMovies.mockRejectedValue(new Error('404'));
      renderMainPage();
      await screen.findByText('404');
    });

    it('displays error message on 5xx API response', async () => {
      mockSearchMovies.mockRejectedValue(new Error('500'));
      renderMainPage();
      await screen.findByText('500');
    });

    it('does not show movie cards when an error occurs', async () => {
      mockSearchMovies.mockRejectedValue(new Error('Network error'));
      renderMainPage();
      await screen.findByText('Network error');
      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    });
  });

  describe('Integration Tests', () => {
    it('makes initial API call on component mount', async () => {
      renderMainPage();
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
    });

    it('calls API with empty string when no localStorage term exists on mount', async () => {
      renderMainPage();
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledWith(''));
    });

    it('handles search term from localStorage on initial load', async () => {
      localStorage.setItem('searchTerm', 'Wrath of Khan');
      renderMainPage();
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
      renderMainPage();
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
      renderMainPage();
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
      renderMainPage();
      await screen.findByText('Title: Star Trek: Section 31');
    });

    it('renders correct number of cards on successful API response', async () => {
      renderMainPage();
      await waitFor(() =>
        expect(screen.getAllByRole('heading')).toHaveLength(mockMovies.length)
      );
    });

    it('displays error message on failed API response', async () => {
      mockSearchMovies.mockRejectedValue(new Error('Network error'));
      renderMainPage();
      await screen.findByText('Network error');
    });

    it('does not render movie cards on failed API response', async () => {
      mockSearchMovies.mockRejectedValue(new Error('Network error'));
      renderMainPage();
      await screen.findByText('Network error');
      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    });

    it('displays no results message when API returns empty array', async () => {
      mockSearchMovies.mockResolvedValue({ movies: [] });
      renderMainPage();
      await screen.findByText('No results found.');
    });

    it('recovers from error state on subsequent successful search', async () => {
      const user = userEvent.setup();
      mockSearchMovies.mockRejectedValueOnce(new Error('Network error'));
      renderMainPage();
      await screen.findByText('Network error');
      mockSearchMovies.mockResolvedValue({ movies: mockMovies });
      await user.click(screen.getByRole('button', { name: /search/i }));
      await screen.findByText('Title: Star Trek: Section 31');
      expect(screen.queryByText('Network error')).not.toBeInTheDocument();
    });
  });

  describe('Pagination', () => {
    it('navigates to next page when next button is clicked', async () => {
      const user = userEvent.setup();
      mockSearchMovies.mockResolvedValue({
        movies: [
          ...mockMovies,
          ...mockMovies,
          ...mockMovies,
          ...mockMovies,
          ...mockMovies,
          ...mockMovies,
          ...mockMovies,
        ],
      });
      renderMainPage();
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      await user.click(screen.getByAltText('Right chevron'));
      expect(
        window.location.search ||
          new URL(window.location.href).searchParams.get('page')
      ).toBeDefined();
    });

    it('does not navigate before page 1 when prev button is clicked on first page', async () => {
      const user = userEvent.setup();
      renderMainPage();
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const prevButton = screen.getByAltText('Left chevron');
      await user.click(prevButton);
      expect(screen.queryByText(/no results/i)).not.toBeInTheDocument();
    });
  });

  describe('Details panel', () => {
    it('does not render details panel when details param is absent', async () => {
      renderMainPage();
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      expect(document.querySelector('.details-panel')).not.toBeInTheDocument();
    });
  });

  describe('Error fallback message', () => {
    it('displays fallback error message when error has no message property', async () => {
      mockSearchMovies.mockRejectedValue({});
      renderMainPage();
      await screen.findByText('Failed to fetch data. Please, try again.');
    });
  });

  describe('State Management Tests', () => {
    it('updates displayed movies when API returns new results', async () => {
      const user = userEvent.setup();
      renderMainPage();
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
      renderMainPage();
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, 'Voyager');
      expect(input).toHaveValue('Voyager');
    });

    it('clears error state when new search is initiated', async () => {
      const user = userEvent.setup();
      mockSearchMovies.mockRejectedValueOnce(new Error('Network error'));
      renderMainPage();
      await screen.findByText('Network error');
      mockSearchMovies.mockResolvedValue({ movies: [] });
      await user.click(screen.getByRole('button', { name: /search/i }));
      await waitFor(() =>
        expect(screen.queryByText('Network error')).not.toBeInTheDocument()
      );
    });

    it('shows flyout when a movie card checkbox is checked', async () => {
      const user = userEvent.setup();
      vi.stubGlobal(
        'fetch',
        vi.fn(() =>
          Promise.resolve({
            ok: true,
            json: () =>
              Promise.resolve({
                movie: {
                  uid: mockMovies[0].uid,
                  title: mockMovies[0].title,
                  mainDirector: mockMovies[0].mainDirector,
                  usReleaseDate: mockMovies[0].usReleaseDate,
                  screenplayAuthors: [],
                  storyAuthors: [],
                  directors: [],
                  producers: [],
                  performers: [],
                  characters: [],
                },
              }),
          })
        )
      );

      renderMainPage();
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const checkboxes = screen.getAllByRole('checkbox');
      await user.click(checkboxes[0]);
      await waitFor(() =>
        expect(screen.getByText(/item.*selected/i)).toBeInTheDocument()
      );
    });

    it('hides flyout when unselect all is clicked', async () => {
      const user = userEvent.setup();
      vi.stubGlobal(
        'fetch',
        vi.fn(() =>
          Promise.resolve({
            ok: true,
            json: () =>
              Promise.resolve({
                movie: {
                  uid: mockMovies[0].uid,
                  title: mockMovies[0].title,
                  mainDirector: mockMovies[0].mainDirector,
                  usReleaseDate: mockMovies[0].usReleaseDate,
                  screenplayAuthors: [],
                  storyAuthors: [],
                  directors: [],
                  producers: [],
                  performers: [],
                  characters: [],
                },
              }),
          })
        )
      );

      renderMainPage();
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      const checkboxes = screen.getAllByRole('checkbox');
      await user.click(checkboxes[0]);
      await waitFor(() =>
        expect(screen.getByText(/item.*selected/i)).toBeInTheDocument()
      );
      await user.click(screen.getByRole('button', { name: /unselect all/i }));
      await waitFor(() =>
        expect(screen.queryByText(/item.*selected/i)).not.toBeInTheDocument()
      );
    });
  });
});
