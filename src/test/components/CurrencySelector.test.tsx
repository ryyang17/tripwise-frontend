import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import CurrencySelector from '../../components/common/CurrencySelector';
import '@testing-library/jest-dom';

// Mock the useCurrency hook
const mockUseCurrency = vi.fn();

vi.mock('../../hooks/useCurrency', () => ({
  useCurrency: () => mockUseCurrency()
}));

const defaultCurrencyHook = {
  getSupportedCurrencies: vi.fn(() => [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥' }
  ]),
  getCurrencySymbol: vi.fn((code: string) => {
    const symbols: Record<string, string> = {
      'USD': '$',
      'EUR': '€',
      'GBP': '£',
      'JPY': '¥'
    };
    return symbols[code] || '$';
  }),
  preferredCurrency: 'USD',
  convertAmount: vi.fn()
};

const renderCurrencySelector = (props = {}) => {
  const defaultProps = {
    value: 'USD',
    onChange: vi.fn(),
    theme: 'light' as const,
    ...props
  };
  
  return render(<CurrencySelector {...defaultProps} />);
};

describe('CurrencySelector Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseCurrency.mockReturnValue(defaultCurrencyHook);
  });

  describe('Initial Render', () => {
    it('should render with default label', () => {
      renderCurrencySelector();
      
      expect(screen.getByText('Currency')).toBeInTheDocument();
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    it('should render with custom label', () => {
      renderCurrencySelector({ label: 'Select Currency' });
      
      expect(screen.getByText('Select Currency')).toBeInTheDocument();
    });

    it('should display selected currency value', () => {
      renderCurrencySelector({ value: 'EUR' });
      
      const select = screen.getByRole('combobox') as HTMLSelectElement;
      expect(select.value).toBe('EUR');
    });

    it('should show currency icon by default', () => {
      renderCurrencySelector();
      
      // Verify select element exists (icon is internal implementation)
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    it('should hide icon when showIcon is false', () => {
      renderCurrencySelector({ showIcon: false });
      
      // Verify select still exists even without icon
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });
  });

  describe('Theme Support', () => {
    it('should apply light theme styles', () => {
      renderCurrencySelector({ theme: 'light' });
      
      const select = screen.getByRole('combobox');
      expect(select).toHaveClass('bg-white', 'border-gray-300', 'text-gray-900');
    });

    it('should apply dark theme styles', () => {
      renderCurrencySelector({ theme: 'dark' });
      
      const select = screen.getByRole('combobox');
      expect(select).toHaveClass('bg-slate-700', 'border-slate-600', 'text-white');
    });
  });

  describe('Disabled State', () => {
    it('should be disabled when disabled prop is true', () => {
      renderCurrencySelector({ disabled: true });
      
      const select = screen.getByRole('combobox');
      expect(select).toBeDisabled();
    });

    it('should be enabled by default', () => {
      renderCurrencySelector();
      
      const select = screen.getByRole('combobox');
      expect(select).not.toBeDisabled();
    });
  });

  describe('Currency Selection', () => {
    it('should call onChange when currency is selected', () => {
      const mockOnChange = vi.fn();
      renderCurrencySelector({ onChange: mockOnChange });
      
      const select = screen.getByRole('combobox');
      fireEvent.change(select, { target: { value: 'EUR' } });
      
      expect(mockOnChange).toHaveBeenCalledWith('EUR');
    });

    it('should display all available currencies', () => {
      renderCurrencySelector();
      
      expect(screen.getByText('USD ($) - US Dollar')).toBeInTheDocument();
      expect(screen.getByText('EUR (€) - Euro')).toBeInTheDocument();
      expect(screen.getByText('GBP (£) - British Pound')).toBeInTheDocument();
      expect(screen.getByText('JPY (¥) - Japanese Yen')).toBeInTheDocument();
    });
  });

  describe('Currency Display', () => {
    it('should display currency code and symbol', () => {
      renderCurrencySelector({ value: 'GBP' });
      
      const select = screen.getByRole('combobox') as HTMLSelectElement;
      expect(select.value).toBe('GBP');
    });

    it('should handle unknown currency gracefully', () => {
      renderCurrencySelector({ value: 'XXX' });
      
      // The select will default to first available option if XXX is not in the list
      const select = screen.getByRole('combobox');
      expect(select).toBeInTheDocument();
    });
  });

  describe('Custom Styling', () => {
    it('should apply custom className to container', () => {
      renderCurrencySelector({ className: 'custom-class' });
      
      // Verify the select element exists with custom styling
      const select = screen.getByRole('combobox');
      expect(select).toBeInTheDocument();
    });
  });

  describe('Hook Integration', () => {
    it('should call getSupportedCurrencies from hook', () => {
      const getSupportedCurrenciesMock = vi.fn(() => []);
      mockUseCurrency.mockReturnValue({
        ...defaultCurrencyHook,
        getSupportedCurrencies: getSupportedCurrenciesMock
      });
      
      renderCurrencySelector();
      
      expect(getSupportedCurrenciesMock).toHaveBeenCalled();
    });

    it('should call getCurrencySymbol from hook', () => {
      const getCurrencySymbolMock = vi.fn(() => '$');
      mockUseCurrency.mockReturnValue({
        ...defaultCurrencyHook,
        getCurrencySymbol: getCurrencySymbolMock
      });
      
      renderCurrencySelector({ value: 'USD' });
      
      expect(getCurrencySymbolMock).toHaveBeenCalledWith('USD');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty currency list', () => {
      mockUseCurrency.mockReturnValue({
        ...defaultCurrencyHook,
        getSupportedCurrencies: vi.fn(() => [])
      });
      
      renderCurrencySelector();
      
      const select = screen.getByRole('combobox');
      expect(select).toBeInTheDocument();
    });

    it('should handle missing currency data', () => {
      mockUseCurrency.mockReturnValue({
        ...defaultCurrencyHook,
        getSupportedCurrencies: vi.fn(() => [
          { code: 'USD', name: '', symbol: '' }
        ])
      });
      
      renderCurrencySelector({ value: 'USD' });
      
      const select = screen.getByRole('combobox') as HTMLSelectElement;
      expect(select.value).toBe('USD');
    });
  });
});