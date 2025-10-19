import React from 'react';
import { Globe, DollarSign } from 'lucide-react';
import { useCurrency } from '../../hooks/useCurrency';

interface CurrencySelectorProps {
  value: string;
  onChange: (currencyCode: string) => void;
  theme: 'dark' | 'light';
  label?: string;
  showIcon?: boolean;
  className?: string;
  disabled?: boolean;
}

const CurrencySelector: React.FC<CurrencySelectorProps> = ({
  value,
  onChange,
  theme,
  label = 'Currency',
  showIcon = true,
  className = '',
  disabled = false
}) => {
  const { getSupportedCurrencies, getCurrencySymbol } = useCurrency();
  const currencies = getSupportedCurrencies();

  const baseClasses = `
    w-full px-4 py-3 rounded-lg border text-left font-medium transition-all duration-200 
    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-blue-400'}
    ${theme === 'dark' 
      ? 'bg-slate-700 border-slate-600 text-white hover:bg-slate-600' 
      : 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'
    }
  `;

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className={`block text-sm font-medium ${
          theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
        }`}>
          {showIcon && <Globe className="inline-block mr-2 mb-1" size={16} />}
          {label}
        </label>
      )}
      
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={baseClasses.trim()}
        >
          {currencies.map((currency) => (
            <option 
              key={currency.code} 
              value={currency.code}
              className={theme === 'dark' ? 'bg-slate-700 text-white' : 'bg-white text-gray-900'}
            >
              {currency.code} ({currency.symbol}) - {currency.name}
            </option>
          ))}
        </select>
        
        {showIcon && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <DollarSign className={`h-5 w-5 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`} />
          </div>
        )}
      </div>
      
      {/* Display current currency symbol as helper text */}
      <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
        Selected: {getCurrencySymbol(value)} ({value})
      </p>
    </div>
  );
};

export default CurrencySelector;