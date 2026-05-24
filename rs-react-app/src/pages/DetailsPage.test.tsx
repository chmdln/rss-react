import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, Outlet } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from '../store/store';
import { ThemeProvider } from '../context/ThemeProvider';
import DetailsPage from './DetailsPage';

const mockHandleCloseDetail = vi.fn();
const mockCurrentPage = '1';

const mockMovie = {
  uid: 'MOMA0000001',
  title: 'Star Trek: The Motion Picture',
  mainDirector: { name: 'Robert Wise' },
  usReleaseDate: '1979-12-07',
  screenplayAuthors: [{ name: 'Harold Livingston' }],
  storyAuthors: [{ name: 'Alan Dean Foster' }],
  directors: [{ name: 'Rob Wise' }],
  producers: [{ name: 'Gene Roddenberry' }],
  performers: [{ name: 'William Shatner' }, { name: 'Leonard Nimoy' }],
  characters: [{ name: 'James T. Kirk' }, { name: 'Spock' }],
};

function ParentWithOutlet() {
  return (
    <Outlet
      context={{
        handleCloseDetail: mockHandleCloseDetail,
        currentPage: mockCurrentPage,
      }}
    />
  );
}

function renderDetailsPage(movieId = 'MOMA0000001') {
  return render(
    <MemoryRouter initialEntries={[`/?page=1&details=${movieId}`]}>
      <Provider store={store}>
        <ThemeProvider>
          <Routes>
            <Route path="/" element={<ParentWithOutlet />}>
              <Route index element={<DetailsPage />} />
            </Route>
          </Routes>
        </ThemeProvider>
      </Provider>
    </MemoryRouter>
  );
}

describe('DetailsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Loading state', () => {
    it('shows loading indicator while fetching', () => {
      vi.stubGlobal(
        'fetch',
        vi.fn(() => new Promise(() => {}))
      );
      renderDetailsPage();
      expect(screen.getByText('Loading movie details')).toBeInTheDocument();
    });
  });

  describe('Success state', () => {
    beforeEach(() => {
      vi.stubGlobal(
        'fetch',
        vi.fn(() =>
          Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ movie: mockMovie }),
          })
        )
      );
    });

    it('renders movie title after fetch', async () => {
      renderDetailsPage();
      await screen.findByText('Title: Star Trek: The Motion Picture');
    });

    it('renders main director', async () => {
      renderDetailsPage();
      await waitFor(() =>
        expect(screen.getByText('Robert Wise')).toBeInTheDocument()
      );
    });

    it('renders release date', async () => {
      renderDetailsPage();
      await waitFor(() =>
        expect(screen.getByText('1979-12-07')).toBeInTheDocument()
      );
    });

    it('renders screenplay authors', async () => {
      renderDetailsPage();
      await waitFor(() =>
        expect(screen.getByText('Harold Livingston')).toBeInTheDocument()
      );
    });

    it('renders multiple performers joined by comma', async () => {
      renderDetailsPage();
      await waitFor(() =>
        expect(
          screen.getByText('William Shatner, Leonard Nimoy')
        ).toBeInTheDocument()
      );
    });

    it('renders multiple characters joined by comma', async () => {
      renderDetailsPage();
      await waitFor(() =>
        expect(screen.getByText('James T. Kirk, Spock')).toBeInTheDocument()
      );
    });

    it('renders "Unknown" for empty arrays', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn(() =>
          Promise.resolve({
            ok: true,
            json: () =>
              Promise.resolve({
                movie: { ...mockMovie, storyAuthors: [], producers: [] },
              }),
          })
        )
      );
      renderDetailsPage();
      await waitFor(() => {
        const unknowns = screen.getAllByText('Unknown');
        expect(unknowns.length).toBeGreaterThanOrEqual(2);
      });
    });

    it('calls fetch with correct movie uid', async () => {
      renderDetailsPage('MOMA0000001');
      await waitFor(() =>
        expect(fetch).toHaveBeenCalledWith(
          'https://stapi.co/api/v1/rest/movie?uid=MOMA0000001'
        )
      );
    });
  });

  describe('Error state', () => {
    it('displays error message when fetch fails', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn(() => Promise.resolve({ ok: false }))
      );
      renderDetailsPage();
      await screen.findByText('Failed to fetch movie data.');
    });

    it('displays error message when fetch throws', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn(() => Promise.reject(new Error('Network error')))
      );
      renderDetailsPage();
      await screen.findByText('Network error');
    });
  });

  describe('Close button', () => {
    beforeEach(() => {
      vi.stubGlobal(
        'fetch',
        vi.fn(() =>
          Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ movie: mockMovie }),
          })
        )
      );
    });

    it('renders close button', async () => {
      renderDetailsPage();
      await waitFor(() =>
        expect(screen.getByRole('button', { name: '✕' })).toBeInTheDocument()
      );
    });

    it('calls handleCloseDetail with currentPage when close is clicked', async () => {
      const user = userEvent.setup();
      renderDetailsPage();
      await waitFor(() => screen.getByRole('button', { name: '✕' }));
      await user.click(screen.getByRole('button', { name: '✕' }));
      expect(mockHandleCloseDetail).toHaveBeenCalledWith('1');
    });
  });

  describe('No movie id', () => {
    it('renders nothing when details param is missing', () => {
      render(
        <MemoryRouter initialEntries={['/?page=1']}>
          <Provider store={store}>
            <ThemeProvider>
              <Routes>
                <Route path="/" element={<ParentWithOutlet />}>
                  <Route index element={<DetailsPage />} />
                </Route>
              </Routes>
            </ThemeProvider>
          </Provider>
        </MemoryRouter>
      );
      expect(screen.queryByText(/title:/i)).not.toBeInTheDocument();
      expect(fetch).not.toHaveBeenCalled();
    });
  });
});
