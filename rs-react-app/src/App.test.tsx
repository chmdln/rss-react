import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { ThemeProvider } from './context/ThemeProvider';
import selectedItemsReducer from './store/selectedItemsSlice';
import App from './App';
import { searchMovies } from './services/api';

vi.mock('./services/api', () => ({
  searchMovies: vi.fn(),
}));

const mockSearchMovies = searchMovies as ReturnType<typeof vi.fn>;

function renderApp(initialEntry = '/') {
  const store = configureStore({
    reducer: { selectedItems: selectedItemsReducer },
  });

  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Provider store={store}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </Provider>
    </MemoryRouter>
  );
}

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchMovies.mockResolvedValue({ movies: [] });
  });

  describe('Theme toggle button', () => {
    it('renders the theme toggle button', async () => {
      renderApp();
      expect(
        screen.getByRole('button', { name: /theme icon/i })
      ).toBeInTheDocument();
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
    });

    it('sets data-theme to light by default', async () => {
      renderApp();
      await waitFor(() => expect(mockSearchMovies).toHaveBeenCalledTimes(1));
      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });

    it('switches data-theme to dark when toggle is clicked', async () => {
      const user = userEvent.setup();
      renderApp();
      await user.click(screen.getByRole('button', { name: /theme icon/i }));
      await waitFor(() =>
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
      );
    });

    it('switches back to light theme when toggled twice', async () => {
      const user = userEvent.setup();
      renderApp();
      const btn = screen.getByRole('button', { name: /theme icon/i });
      await user.click(btn);
      await user.click(btn);
      await waitFor(() =>
        expect(document.documentElement.getAttribute('data-theme')).toBe(
          'light'
        )
      );
    });

    it('applies dark class to button when theme is dark', async () => {
      const user = userEvent.setup();
      renderApp();
      const btn = screen.getByRole('button', { name: /theme icon/i });
      await user.click(btn);
      await waitFor(() => expect(btn).toHaveClass('dark'));
    });

    it('removes dark class from button when switched back to light', async () => {
      const user = userEvent.setup();
      renderApp();
      const btn = screen.getByRole('button', { name: /theme icon/i });
      await user.click(btn);
      await user.click(btn);
      await waitFor(() => expect(btn).not.toHaveClass('dark'));
    });

    it('is visible on the about page', async () => {
      renderApp('/about');
      expect(
        screen.getByRole('button', { name: /theme icon/i })
      ).toBeInTheDocument();
    });

    it('is visible on the 404 page', async () => {
      renderApp('/unknown-route');
      expect(
        screen.getByRole('button', { name: /theme icon/i })
      ).toBeInTheDocument();
    });
  });
});
