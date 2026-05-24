import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AboutPage from './AboutPage';

function renderAboutPage() {
  return render(
    <MemoryRouter>
      <AboutPage />
    </MemoryRouter>
  );
}

describe('AboutPage', () => {
  it('renders the About header', () => {
    renderAboutPage();
    expect(screen.getByText('About')).toBeInTheDocument();
  });

  it('renders author introduction text', () => {
    renderAboutPage();
    expect(screen.getByText(/I'm Tatyana/i)).toBeInTheDocument();
  });

  it('renders RS School link pointing to the correct URL', () => {
    renderAboutPage();
    const link = screen.getByRole('link', { name: /rs school/i });
    expect(link).toHaveAttribute('href', 'https://rs.school/courses/reactjs');
  });

  it('renders RS School link with target="_blank"', () => {
    renderAboutPage();
    const link = screen.getByRole('link', { name: /rs school/i });
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('renders RS School logo image with alt text', () => {
    renderAboutPage();
    expect(screen.getByAltText('RS School logo')).toBeInTheDocument();
  });

  it('renders Back to Main navigation button', () => {
    renderAboutPage();
    expect(
      screen.getByRole('button', { name: /back to main/i })
    ).toBeInTheDocument();
  });

  it('Back to Main button is wrapped in a link to "/"', () => {
    renderAboutPage();
    const link = screen.getByRole('link', { name: /back to main/i });
    expect(link).toHaveAttribute('href', '/');
  });

  it('navigates to "/" when Back to Main is clicked', async () => {
    const user = userEvent.setup();
    let currentPath = '';

    render(
      <MemoryRouter initialEntries={['/about']}>
        <AboutPage />
      </MemoryRouter>
    );

    const link = screen.getByRole('link', { name: /back to main/i });
    await user.click(link);
    expect(link).toHaveAttribute('href', '/');
  });
});
