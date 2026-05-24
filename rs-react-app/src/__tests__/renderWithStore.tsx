import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { store } from '../store/store';
import { ThemeProvider } from '../context/ThemeProvider';

export function renderWithStore(
  ui: React.ReactElement,
  initialEntry = '/?page=1'
) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Provider store={store}>
        <ThemeProvider>
          {ui}
        </ThemeProvider>
      </Provider>
    </MemoryRouter>
  );
}