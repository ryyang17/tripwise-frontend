import React, { useState, useCallback, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css';
import 'leaflet-defaulticon-compatibility';
import './LeafletMap.css';
import { MapPin, Route, Search } from 'lucide-react';
import { Location } from '../../types/itinerary';
import { Theme } from '../../types';

interface LeafletMapComponentProps {
  theme: Theme;
  center?: { lat: number; lng: number };
  zoom?: number;
  height?: string;
  onLocationSelect?: (location: Location) => void;
  markers?: Array<{ position: { lat: number; lng: number }; title: string; id: string }>;
  showRoutes?: boolean;
  waypoints?: Array<{ lat: number; lng: number }>;
  enableLocationSearch?: boolean;
}

const defaultCenter = {
  lat: 52.3676, // Amsterdam coordinates as default
  lng: 4.9041
};

// Custom map event handler component
const MapClickHandler: React.FC<{ onLocationSelect?: (location: Location) => void }> = ({ onLocationSelect }) => {
  useMapEvents({
    click: async (e: any) => {
      if (onLocationSelect) {
        const { lat, lng } = e.latlng;
        
        // Reverse geocoding using Nominatim (free)
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
          );
          const data = await response.json();
          
          const location: Location = {
            address: data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
            latitude: lat,
            longitude: lng,
            placeId: data.place_id?.toString()
          };
          
          onLocationSelect(location);
        } catch (error) {
          console.error('Geocoding error:', error);
          // Fallback to coordinates
          const location: Location = {
            address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
            latitude: lat,
            longitude: lng
          };
          onLocationSelect(location);
        }
      }
    }
  });
  
  return null;
};

// Route line component
const RouteLine: React.FC<{ waypoints: Array<{ lat: number; lng: number }> }> = ({ waypoints }) => {
  const map = useMap();
  
  useEffect(() => {
    if (waypoints.length >= 2) {
      // Create route line
      const routeCoords = waypoints.map(wp => [wp.lat, wp.lng] as [number, number]);
      const polyline = L.polyline(routeCoords, { 
        color: '#3b82f6', 
        weight: 4,
        opacity: 0.7 
      }).addTo(map);
      
      // Fit map to route bounds
      const group = new L.FeatureGroup([polyline]);
      map.fitBounds(group.getBounds().pad(0.1));
      
      return () => {
        map.removeLayer(polyline);
      };
    }
  }, [waypoints, map]);
  
  return null;
};

const LeafletMapComponent: React.FC<LeafletMapComponentProps> = ({
  theme,
  center = defaultCenter,
  zoom = 10,
  height = '400px',
  onLocationSelect,
  markers = [],
  showRoutes = false,
  waypoints = [],
  enableLocationSearch = true
}) => {
  const [searchValue, setSearchValue] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{
    display_name: string;
    lat: string;
    lon: string;
    place_id: string;
  }>>([]);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const mapRef = useRef<any>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setSearchResults([]);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Search function using Nominatim
  const searchLocation = useCallback(async (query: string) => {
    if (query.length < 3) {
      setSearchResults([]);
      return;
    }
    
    setIsSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`
      );
      const data = await response.json();
      setSearchResults(data);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue) {
        searchLocation(searchValue);
      } else {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchValue, searchLocation]);

  const handleSearchResultClick = (result: any) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    
    const location: Location = {
      address: result.display_name,
      latitude: lat,
      longitude: lng,
      placeId: result.place_id
    };

    setSelectedLocation({ lat, lng });
    
    if (onLocationSelect) {
      onLocationSelect(location);
    }
    
    // Pan map to location
    if (mapRef.current) {
      mapRef.current.setView([lat, lng], 15);
    }
    
    setSearchValue('');
    setSearchResults([]);
  };

  // Custom marker icon for selected location
  const selectedIcon = new L.Icon({
    iconUrl: 'data:image/svg+xml;base64,' + btoa(`
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="${theme === 'dark' ? '#ef4444' : '#dc2626'}"/>
      </svg>
    `),
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });

  return (
    <div className={`rounded-lg overflow-hidden ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
      {/* Search Input */}
      {enableLocationSearch && (
        <div className="p-4 border-b border-gray-200 dark:border-slate-700 search-container">
          <div className="relative" ref={searchContainerRef}>
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 z-10" />
            <input
              type="text"
              placeholder="Search for a location..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 rounded-lg border ${
                theme === 'dark' 
                  ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' 
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              } focus:ring-2 focus:ring-blue-500 focus:border-transparent relative z-20`}
            />
            
            {/* Search Results Dropdown */}
            {(searchResults.length > 0 || isSearching) && (
              <div className={`search-dropdown top-full left-0 right-0 mt-2 rounded-lg border shadow-xl max-h-64 overflow-y-auto ${
                theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-300'
              }`}>
                {isSearching ? (
                  <div className="p-3 text-center">
                    <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Searching...</span>
                  </div>
                ) : (
                  searchResults.map((result, index) => (
                    <button
                      key={index}
                      onClick={() => handleSearchResultClick(result)}
                      className={`w-full text-left p-3 hover:bg-opacity-80 transition-colors ${
                        theme === 'dark' ? 'hover:bg-slate-600' : 'hover:bg-gray-100'
                      } ${index > 0 ? 'border-t border-gray-200 dark:border-slate-600' : ''}`}
                    >
                      <div className="flex items-start">
                        <MapPin className="w-4 h-4 mt-0.5 mr-2 text-gray-400 flex-shrink-0" />
                        <span className="text-sm">{result.display_name}</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Map Container */}
      <div style={{ height }} className="relative z-0">
        <MapContainer
          center={[center.lat, center.lng]}
          zoom={zoom}
          style={{ height: '100%', width: '100%' }}
          ref={mapRef}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          
          {/* Map click handler */}
          {onLocationSelect && <MapClickHandler onLocationSelect={onLocationSelect} />}
          
          {/* Regular markers */}
          {markers.map((marker, index) => (
            <Marker
              key={marker.id}
              position={[marker.position.lat, marker.position.lng]}
            >
              <Popup>
                <div className="text-sm">
                  <strong>{index + 1}. {marker.title}</strong>
                </div>
              </Popup>
            </Marker>
          ))}
          
          {/* Selected location marker */}
          {selectedLocation && (
            <Marker
              position={[selectedLocation.lat, selectedLocation.lng]}
              icon={selectedIcon}
            >
              <Popup>
                <div className="text-sm">
                  <strong>Selected Location</strong>
                  <br />
                  {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
                </div>
              </Popup>
            </Marker>
          )}
          
          {/* Route line */}
          {showRoutes && waypoints.length >= 2 && (
            <RouteLine waypoints={waypoints} />
          )}
        </MapContainer>
      </div>

      {/* Controls */}
      <div className="p-4 flex justify-between items-center border-t border-gray-200 dark:border-slate-700">
        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
          <MapPin className="w-4 h-4" />
          <span>Click on the map to select a location</span>
        </div>
        {showRoutes && waypoints.length >= 2 && (
          <div className="flex items-center space-x-2 text-sm text-blue-500">
            <Route className="w-4 h-4" />
            <span>{waypoints.length} stops planned</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeafletMapComponent;