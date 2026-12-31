import React from 'react';
import { Info } from 'lucide-react';
import { Theme } from '../../types';

interface BookingSearchUnavailableProps {
  theme: Theme;
}

//note: shown everywhere the flight and hotel search used to be
const BookingSearchUnavailable: React.FC<BookingSearchUnavailableProps> = ({ theme }) => (
  <div
    role="status"
    className={`flex items-start gap-3 rounded-lg border p-4 text-left ${
      theme === 'dark'
        ? 'bg-slate-800 border-slate-600 text-gray-200'
        : 'bg-yellow-50 border-yellow-200 text-gray-800'
    }`}
  >
    <Info className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: '#faa935' }} aria-hidden="true" />
    <div>
      <p className="font-semibold">Flight and hotel search is no longer available</p>
      <p className="text-sm opacity-80">
        You can still view and manage bookings you saved earlier.
      </p>
    </div>
  </div>
);

export default BookingSearchUnavailable;
