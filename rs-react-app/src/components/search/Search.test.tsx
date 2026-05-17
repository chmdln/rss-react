import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Search from './Search';

const mockOnInputChange = vi.fn();
const mockOnClickSearch = vi.fn();

const renderSearch = (searchTerm = '') => {
  render(
    <Search
      searchTerm={searchTerm}
      onInputChange={mockOnInputChange}
      onClickSearch={mockOnClickSearch}
    />
  );
};

describe('Search', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering tests', () => {
    it('renders search input', () => {
      renderSearch();
      expect(screen.getByRole('textbox')).toBeInTheDocument();
    });

    it('renders search button', () => {
      renderSearch();
      expect(
        screen.getByRole('button', { name: /search/i })
      ).toBeInTheDocument();
    });

    it('displays the searchTerm prop value in the input', () => {
      renderSearch('Inception');
      expect(screen.getByRole('textbox')).toHaveValue('Inception');
    });

    it('displays empty input when searchTerm prop is empty', () => {
      renderSearch('');
      expect(screen.getByRole('textbox')).toHaveValue('');
    });
  });

  describe('User Interactions tests 1', () => {
    it('calls onInputChange when user types', async () => {
      const user = userEvent.setup();
      renderSearch();
      await user.type(screen.getByRole('textbox'), 'Matrix');
      expect(mockOnInputChange).toHaveBeenCalled();
      expect(mockOnInputChange).toHaveBeenLastCalledWith(
        'Matrix'['Matrix'.length - 1]
      );
    });

    it('calls onClickSearch when search button is clicked', async () => {
      const user = userEvent.setup();
      renderSearch();
      await user.click(screen.getByRole('button', { name: /search/i }));
      expect(mockOnClickSearch).toHaveBeenCalledTimes(1);
    });

    it('does not call onClickSearch on input enter by default', async () => {
      const user = userEvent.setup();
      renderSearch();
      await user.type(screen.getByRole('textbox'), 'Matrix{Enter}');
      expect(mockOnClickSearch).not.toHaveBeenCalled();
    });
  });
});
