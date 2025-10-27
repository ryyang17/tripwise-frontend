import React, { useState, useEffect } from 'react';
import { Activity, Plane, Building2, MapPin, AlertCircle } from 'lucide-react';
import { ExternalBookingService } from '../../services/externalBookingService';
import { Theme } from '../../types';

interface ApiUsageMonitorProps {
  theme: Theme;
}

const ApiUsageMonitor: React.FC<ApiUsageMonitorProps> = ({ theme }) => {
  const [remainingCalls, setRemainingCalls] = useState({
    flights: 0,
    hotels: 0,
    locations: 0
  });

  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const updateUsage = () => {
      const remaining = ExternalBookingService.getRemainingCalls();
      setRemainingCalls(remaining);
    };

    // Update immediately
    updateUsage();

    // Update every 30 seconds
    const interval = setInterval(updateUsage, 30000);

    return () => clearInterval(interval);
  }, []);

  const getUsageColor = (remaining: number, total: number) => {
    const percentage = (remaining / total) * 100;
    if (percentage > 50) return 'text-green-600';
    if (percentage > 20) return 'text-yellow-600';
    return 'text-red-600';
  };

  const themeClasses = {
    container: theme === 'dark' ? 'bg-gray-800 text-white border-gray-700' : 'bg-white text-gray-900 border-gray-200',
    button: theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100',
    badge: theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
  };

  const totalCalls = remainingCalls.flights + remainingCalls.hotels + remainingCalls.locations;
  const hasLowUsage = totalCalls < 10;

  return (
    <div className={`${themeClasses.container} border rounded-lg p-3`}>
      <div 
        className={`flex items-center justify-between cursor-pointer ${themeClasses.button} rounded px-2 py-1`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4" />
          <span className="font-medium text-sm">API Usage</span>
          {hasLowUsage && (
            <AlertCircle className="w-4 h-4 text-orange-500" />
          )}
        </div>
        <div className={`${themeClasses.badge} px-2 py-1 rounded text-xs font-medium`}>
          {totalCalls} calls left today
        </div>
      </div>

      {isExpanded && (
        <div className="mt-3 space-y-2">
          <div className="text-xs opacity-70 mb-2">
            Daily limits reset at midnight. Free tier limits apply.
          </div>
          
          <div className="grid grid-cols-1 gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Plane className="w-3 h-3" />
                <span className="text-sm">Flights</span>
              </div>
              <span className={`text-sm font-medium ${getUsageColor(remainingCalls.flights, 20)}`}>
                {remainingCalls.flights}/20
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-3 h-3" />
                <span className="text-sm">Hotels</span>
              </div>
              <span className={`text-sm font-medium ${getUsageColor(remainingCalls.hotels, 15)}`}>
                {remainingCalls.hotels}/15
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-3 h-3" />
                <span className="text-sm">Locations</span>
              </div>
              <span className={`text-sm font-medium ${getUsageColor(remainingCalls.locations, 50)}`}>
                {remainingCalls.locations}/50
              </span>
            </div>
          </div>

          {hasLowUsage && (
            <div className="mt-3 p-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-800">
              <AlertCircle className="w-3 h-3 inline mr-1" />
              Low API usage remaining. Searches may fall back to demo data.
            </div>
          )}

          <div className="mt-3 pt-2 border-t border-gray-200 text-xs opacity-60">
            <div>• Amadeus Test API: 1,000 requests/month (free)</div>
            <div>• Daily limits prevent overuse</div>
            <div>• Falls back to demo data when limits reached</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApiUsageMonitor;