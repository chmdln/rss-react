import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { configureStore } from '@reduxjs/toolkit';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../../context/ThemeProvider';
import selectedItemsReducer, {
  type MovieDetails,
} from '../../store/selectedItemsSlice';
import Flyout from './Flyout';
import * as downloadCsvModule from '../../utils/downloadCsv';

const mockMovie: MovieDetails = {
  uid: 'MOMA0000001',
  title: 'Star Trek: The Motion Picture',
  mainDirector: { name: 'Robert Wise' },
  usReleaseDate: '1979-12-07',
  screenplayAuthors: [{ name: 'Harold Livingston' }],
  storyAuthors: [{ name: 'Alan Dean Foster' }],
  directors: [{ name: 'Rob Wise' }],
  producers: [{ name: 'Gene Roddenberry' }],
  performers: [{ name: 'William Shatner' }],
  characters: [{ name: 'James T. Kirk' }],
  detailsUrl: 'http://localhost:5173/?page=1&details=MOMA0000001',
};

function renderFlyout(preloadedItems: MovieDetails[] = [], pendingCount = 0) {
  const store = configureStore({
    reducer: { selectedItems: selectedItemsReducer },
    preloadedState: {
      selectedItems: {
        items: preloadedItems,
        pendingCount,
        pendingUids: [],
        clearedAt: 0,
      },
    },
  });

  return render(
    <MemoryRouter>
      <Provider store={store}>
        <ThemeProvider>
          <Flyout />
        </ThemeProvider>
      </Provider>
    </MemoryRouter>
  );
}

describe('Flyout', () => {
  describe('Visibility', () => {
    it('does not render when no items are selected and no pending', () => {
      renderFlyout([]);
      expect(screen.queryByText(/selected/i)).not.toBeInTheDocument();
    });

    it('renders when there is at least one selected item', () => {
      renderFlyout([mockMovie]);
      expect(screen.getByText('1 item selected')).toBeInTheDocument();
    });

    it('renders when there are only pending items', () => {
      renderFlyout([], 2);
      expect(screen.getByText('2 items selected')).toBeInTheDocument();
    });
  });

  describe('Item count display', () => {
    it('displays singular "item" for count of 1', () => {
      renderFlyout([mockMovie]);
      expect(screen.getByText('1 item selected')).toBeInTheDocument();
    });

    it('displays plural "items" for count greater than 1', () => {
      const twoMovies = [
        mockMovie,
        { ...mockMovie, uid: 'MOMA0000002', title: 'Star Trek II' },
      ];
      renderFlyout(twoMovies);
      expect(screen.getByText('2 items selected')).toBeInTheDocument();
    });

    it('combines selected and pending counts', () => {
      renderFlyout([mockMovie], 2);
      expect(screen.getByText('3 items selected')).toBeInTheDocument();
    });
  });

  describe('Unselect all button', () => {
    it('renders the Unselect all button', () => {
      renderFlyout([mockMovie]);
      expect(
        screen.getByRole('button', { name: /unselect all/i })
      ).toBeInTheDocument();
    });

    it('clears all items when Unselect all is clicked', async () => {
      const user = userEvent.setup();
      renderFlyout([mockMovie]);
      await user.click(screen.getByRole('button', { name: /unselect all/i }));
      expect(screen.queryByText(/selected/i)).not.toBeInTheDocument();
    });
  });

  describe('Download button', () => {
    it('renders the Download button', () => {
      renderFlyout([mockMovie]);
      expect(
        screen.getByRole('button', { name: /download/i })
      ).toBeInTheDocument();
    });

    it('calls downloadCsv with selected items when Download is clicked', async () => {
      const user = userEvent.setup();
      const spy = vi
        .spyOn(downloadCsvModule, 'downloadCsv')
        .mockImplementation(() => {});
      renderFlyout([mockMovie]);
      await user.click(screen.getByRole('button', { name: /download/i }));
      expect(spy).toHaveBeenCalledWith([mockMovie]);
      spy.mockRestore();
    });
  });
});
