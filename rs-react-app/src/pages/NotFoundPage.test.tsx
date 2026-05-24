import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import NotFoundPage from './NotFoundPage';

function renderNotFoundPage() {
  return render(
    <MemoryRouter>
      <NotFoundPage />
    </MemoryRouter>
  );
}

describe('NotFoundPage', () => {
  it('renders 404 message', () => {
    renderNotFoundPage();
    expect(screen.getByText('404 Page Not Found')).toBeInTheDocument();
  });

  it('renders Back to Main button', () => {
    renderNotFoundPage();
    expect(
      screen.getByRole('button', { name: /back to main/i })
    ).toBeInTheDocument();
  });

  it('Back to Main link points to "/"', () => {
    renderNotFoundPage();
    expect(screen.getByRole('link', { name: /back to main/i })).toHaveAttribute(
      'href',
      '/'
    );
  });

  it('renders on an unknown route', () => {
    render(
      <MemoryRouter initialEntries={['/some/unknown/route']}>
        <NotFoundPage />
      </MemoryRouter>
    );
    expect(screen.getByText('404 Page Not Found')).toBeInTheDocument();
  });
});
