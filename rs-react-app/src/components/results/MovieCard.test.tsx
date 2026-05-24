import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { configureStore } from '@reduxjs/toolkit';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../../context/ThemeProvider';
import selectedItemsReducer from '../../store/selectedItemsSlice';
import MovieCard from './MovieCard';

const mockMovie = {
  uid: 'MOMA0000001',
  title: 'Star Trek: The Motion Picture',
  mainDirector: { name: 'Robert Wise' },
  usReleaseDate: '1979-12-07',
};

const mockMovieDetails = {
  ...mockMovie,
  screenplayAuthors: [{ name: 'Harold Livingston' }],
  storyAuthors: [{ name: 'Alan Dean Foster' }],
  directors: [{ name: 'Robert Wise' }],
  producers: [{ name: 'Gene Roddenberry' }],
  performers: [{ name: 'William Shatner' }],
  characters: [{ name: 'James T. Kirk' }],
};

function makeStore(preloaded = {}) {
  return configureStore({
    reducer: { selectedItems: selectedItemsReducer },
    preloadedState: {
      selectedItems: {
        items: [],
        pendingCount: 0,
        pendingUids: [],
        clearedAt: 0,
        ...preloaded,
      },
    },
  });
}

function renderMovieCard(
  props: Partial<typeof mockMovie> = {},
  preloaded = {}
) {
  const store = makeStore(preloaded);
  const handleOpenDetail = vi.fn();

  render(
    <MemoryRouter initialEntries={['/?page=1']}>
      <Provider store={store}>
        <ThemeProvider>
          <MovieCard
            {...mockMovie}
            {...props}
            handleOpenDetail={handleOpenDetail}
            last={false}
          />
        </ThemeProvider>
      </Provider>
    </MemoryRouter>
  );

  return { store, handleOpenDetail };
}

describe('MovieCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders movie title', () => {
      renderMovieCard();
      expect(
        screen.getByText('Title: Star Trek: The Motion Picture')
      ).toBeInTheDocument();
    });

    it('renders movie director', () => {
      renderMovieCard();
      expect(screen.getByText('Director: Robert Wise')).toBeInTheDocument();
    });

    it('renders release date', () => {
      renderMovieCard();
      expect(screen.getByText('Release date: 1979-12-07')).toBeInTheDocument();
    });

    it('renders "Unknown director" when mainDirector name is missing', () => {
      renderMovieCard({ mainDirector: { name: '' } });
      expect(
        screen.getByText('Director: Unknown director')
      ).toBeInTheDocument();
    });

    it('renders a checkbox', () => {
      renderMovieCard();
      expect(screen.getByRole('checkbox')).toBeInTheDocument();
    });

    it('applies last-item class when last prop is true', () => {
      const store = makeStore();
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <Provider store={store}>
            <ThemeProvider>
              <MovieCard
                {...mockMovie}
                handleOpenDetail={vi.fn()}
                last={true}
              />
            </ThemeProvider>
          </Provider>
        </MemoryRouter>
      );
      expect(document.getElementById('movie-card')).toHaveClass('last-item');
    });
  });

  describe('Checkbox state', () => {
    it('renders unchecked when item is not selected', () => {
      renderMovieCard();
      expect(screen.getByRole('checkbox')).not.toBeChecked();
    });

    it('renders checked when item is already in store', () => {
      renderMovieCard(
        {},
        {
          items: [
            {
              ...mockMovie,
              screenplayAuthors: [],
              storyAuthors: [],
              directors: [],
              producers: [],
              performers: [],
              characters: [],
              detailsUrl: '',
            },
          ],
        }
      );
      expect(screen.getByRole('checkbox')).toBeChecked();
    });

    it('renders checked when item uid is in pendingUids', () => {
      renderMovieCard({}, { pendingUids: ['MOMA0000001'], pendingCount: 1 });
      expect(screen.getByRole('checkbox')).toBeChecked();
    });
  });

  describe('Selection behavior', () => {
    it('dispatches addPendingUid and fetches details when checkbox is checked', async () => {
      const user = userEvent.setup();
      vi.stubGlobal(
        'fetch',
        vi.fn(() =>
          Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ movie: mockMovieDetails }),
          })
        )
      );

      const { store } = renderMovieCard();
      await user.click(screen.getByRole('checkbox'));

      expect(store.getState().selectedItems.pendingUids).not.toContain(
        'MOMA0000001'
      );
      await waitFor(() =>
        expect(store.getState().selectedItems.items).toHaveLength(1)
      );
      expect(store.getState().selectedItems.items[0].uid).toBe('MOMA0000001');
    });

    it('dispatches toggleItem to remove item when already selected', async () => {
      const user = userEvent.setup();
      const preloadedItem = {
        ...mockMovie,
        screenplayAuthors: [],
        storyAuthors: [],
        directors: [],
        producers: [],
        performers: [],
        characters: [],
        detailsUrl: '',
      };

      const { store } = renderMovieCard({}, { items: [preloadedItem] });
      expect(screen.getByRole('checkbox')).toBeChecked();
      await user.click(screen.getByRole('checkbox'));
      await waitFor(() =>
        expect(store.getState().selectedItems.items).toHaveLength(0)
      );
    });

    it('removes pendingUid when fetch fails', async () => {
      const user = userEvent.setup();
      vi.stubGlobal(
        'fetch',
        vi.fn(() => Promise.reject(new Error('Network error')))
      );

      const { store } = renderMovieCard();
      await user.click(screen.getByRole('checkbox'));

      await waitFor(() =>
        expect(store.getState().selectedItems.pendingUids).not.toContain(
          'MOMA0000001'
        )
      );
      expect(store.getState().selectedItems.items).toHaveLength(0);
    });

    it('removes pendingUid when fetch returns non-ok response', async () => {
      const user = userEvent.setup();
      vi.stubGlobal(
        'fetch',
        vi.fn(() => Promise.resolve({ ok: false }))
      );

      const { store } = renderMovieCard();
      await user.click(screen.getByRole('checkbox'));

      await waitFor(() =>
        expect(store.getState().selectedItems.pendingUids).not.toContain(
          'MOMA0000001'
        )
      );
    });
  });

  describe('Click behavior', () => {
    it('calls handleOpenDetail when card is clicked', async () => {
      const user = userEvent.setup();
      const { handleOpenDetail } = renderMovieCard();
      await user.click(screen.getByRole('heading'));
      expect(handleOpenDetail).toHaveBeenCalledTimes(1);
    });

    it('does not call handleOpenDetail when checkbox is clicked', async () => {
      const user = userEvent.setup();
      vi.stubGlobal(
        'fetch',
        vi.fn(() => new Promise(() => {}))
      );
      const { handleOpenDetail } = renderMovieCard();
      await user.click(screen.getByRole('checkbox'));
      expect(handleOpenDetail).not.toHaveBeenCalled();
    });
  });
});
