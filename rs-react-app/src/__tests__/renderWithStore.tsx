import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import selectedItemsReducer from '../store/selectedItemsSlice';
import { ThemeProvider } from '../context/ThemeProvider';

export function renderWithStore(
  ui: React.ReactElement,
  initialEntry = '/?page=1'
) {
  const store = configureStore({
    reducer: { selectedItems: selectedItemsReducer },
  });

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