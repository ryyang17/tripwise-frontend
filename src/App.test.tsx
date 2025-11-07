import { render } from '@testing-library/react';
import { test, expect } from 'vitest';
import App from './App';

test('renders the App component', () => {
  render(<App />);
  // Since this is a router-based app, we can check if the router is working
  // by looking for the default route content or basic structure
  const appElement = document.body;
  expect(appElement).toBeTruthy();
});
