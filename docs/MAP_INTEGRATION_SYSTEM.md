# Map Integration System

This file explains how the map functionality integrates with the backend database for route planning and map persistence. The system uses **OpenRouteService API** for route calculations with comprehensive **map state persistence** to the backend. All map data is **stored in the backend database** for reliable access across sessions.

## ✨ Features

### Route Planning & Visualization

- **Interactive Map**: Click-to-add waypoints with real-time route visualization
- **Smart Waypoint Ordering**: Drag-and-drop or use up/down arrows to reorder stops
- **Activity Integration**: Automatically imports activities with location data as waypoints
- **Route Calculation**: Real-time distance and duration calculations using OpenRouteService
- **Visual Feedback**: Color-coded route lines with numbered waypoint markers

### Backend Integration

- **Persistent Storage**: All saved maps are stored in the backend database
- **Trip Association**: Maps are linked to specific trips via `tripId`
- **Automatic Sync**: Frontend saves complete map state including waypoints and route info
- **Version Control**: Update existing maps or create new versions
- **Multi-Map Support**: Store multiple route variations per trip
- **RESTful API**: Clean API endpoints for CRUD operations on maps

### Enhanced User Experience

- **Save/Load Interface**: Intuitive buttons for saving and loading map states
- **Map Library**: View all previously saved maps with timestamps and details
- **Location Search**: Search for locations using Nominatim geocoding service
- **Real-Time Updates**: Route recalculates automatically when waypoints change
- **Visual Indicators**: Current map highlighting and save success notifications
- **Distance/Duration Display**: Clear presentation of total route metrics

## Getting Started

### Required Setup:

1. **Backend API must be running** at `http://localhost:8080` (or configured URL)
2. **OpenRouteService API key** (optional, uses demo key by default)
3. Backend must implement Map endpoints (see Backend Integration section)
4. User must be authenticated with valid JWT token

### Testing the System:

1. **Create a Route**:

   - Open Route Planner component
   - Click "Add Location" to add waypoints
   - Search for a location or click on the map
   - Click "Add to Route" to add the waypoint
   - Route automatically calculates

2. **Save a Map**:

   - Add at least one waypoint
   - Click "Save" button in header
   - Map state persists to backend database
   - Success message appears

3. **Load a Map**:

   - Click "Load" button
   - Select from list of saved maps
   - Map waypoints and route restore automatically

4. **Update a Map**:
   - Load an existing map
   - Make changes to waypoints
   - Click "Update" button
   - Changes save to backend

## API Setup

### OpenRouteService API (Optional)

- **Website**: https://openrouteservice.org/
- **Free Tier**: 5,000 requests/day
- **Features**: Real route calculations with turn-by-turn directions
- **Fallback**: Demo key provided, or uses straight-line distance calculation

#### Setup Steps (Optional):

1. Create account at https://openrouteservice.org/
2. Generate an API key from your dashboard
3. Add to your `.env` file:
   ```
   REACT_APP_OPENROUTE_API_KEY=your_api_key_here
   ```

**Note**: If no API key is provided, the system uses a demo key with limited requests, or falls back to straight-line distance calculations.

### Nominatim Geocoding (Free, No Key Required)

- **Provider**: OpenStreetMap Nominatim
- **Features**: Location search and reverse geocoding
- **Limits**: Fair use policy (max 1 request/second)
- **Setup**: No configuration required

## Configuration

The app uses OpenRouteService for route calculations with automatic fallback:

### Route Calculation Modes

- **Primary**: OpenRouteService API (accurate driving routes)
- **Fallback**: Straight-line distance calculation (if API unavailable)

### Environment Variables

```bash
# OpenRouteService API key (optional)
REACT_APP_OPENROUTE_API_KEY=your_api_key_here

# Backend API URL (defaults to http://localhost:8080)
REACT_APP_API_URL=http://localhost:8080
```

## Current Implementation: Full Backend Integration

The map system operates with **complete backend persistence**:

### ✅ What Works:

- **Map state persistence** to backend database
- **Trip-specific map storage** linked via tripId
- **Multiple maps per trip** with timestamps
- **Complete state preservation** including waypoints and route info
- **Load from backend** with automatic state restoration
- **Update existing maps** with version control
- **Delete maps** from backend
- **Real-time route calculation** using OpenRouteService
- **Fallback to geometry-based distance** when API unavailable

### ❌ What Requires Setup:

- **Backend API must be running** for save/load functionality
- **Valid JWT authentication** required for all API calls
- **Trip ID must be provided** to RoutePlanner component
- **Backend endpoints** must be implemented (see below)

### Smart Features:

- **Activity Import**: Automatically creates waypoints from trip activities
- **Date/Time Sorting**: Activities sorted chronologically for optimal routing
- **Location Search**: Free-text search using OpenStreetMap data
- **Click-to-Add**: Click anywhere on map to add custom waypoints
- **Visual Route Lines**: Blue polylines connecting waypoints
- **Map Centering**: Automatically fits all waypoints in view

## Backend Integration Architecture

### Data Flow

1. **User creates route** → Frontend state (waypoints, route info)
2. **User clicks Save** → Backend API (POST `/api/trips/{tripId}/maps`)
3. **Backend stores** → Database with complete map state as JSON
4. **User clicks Load** → Backend API (GET `/api/trips/{tripId}/maps`)
5. **Frontend restores** → Map state from JSON payload

### Backend API Endpoints Required

Your backend should implement these endpoints:

#### 1. Create Map

```
POST /api/trips/{tripId}/maps
Content-Type: application/json
Authorization: Bearer {token}

Request Body:
{
  "provider": "openrouteservice",
  "waypoints": "[{\"id\":\"waypoint_123\",\"name\":\"London\",\"lat\":51.5074,\"lng\":-0.1278,\"order\":0}]",
  "distance": "12500.5",
  "duration": "1800",
  "location": "London",
  "rawPayload": "{\"waypoints\":[...],\"routeInfo\":{\"totalDistance\":12500.5,\"totalDuration\":1800,\"instructions\":[...]},\"provider\":\"openrouteservice\"}"
}

Response:
{
  "id": 456,
  "provider": "openrouteservice",
  "waypoints": "[...]",
  "distance": "12500.5",
  "duration": "1800",
  "location": "London",
  "rawPayload": "{...}",
  "userId": 123,
  "tripId": 789,
  "createdAt": "2026-01-05T10:30:00Z",
  "updatedAt": "2026-01-05T10:30:00Z"
}
```

#### 2. Get Maps by Trip

```
GET /api/trips/{tripId}/maps
Authorization: Bearer {token}

Response:
[
  {
    "id": 456,
    "provider": "openrouteservice",
    "waypoints": "[...]",
    "distance": "12500.5",
    "duration": "1800",
    "location": "London",
    "rawPayload": "{...}",
    "userId": 123,
    "tripId": 789,
    "createdAt": "2026-01-05T10:30:00Z",
    "updatedAt": "2026-01-05T10:30:00Z"
  }
]

Note: Returns empty array [] if no maps exist for the trip.
```

#### 3. Get Single Map

```
GET /api/maps/{id}
Authorization: Bearer {token}

Response: Same as create map response

Note: Verifies user ownership before returning data.
```

#### 4. Update Map

```
PUT /api/maps/{id}
Content-Type: application/json
Authorization: Bearer {token}

Request Body: Same as Create Map

Response: Updated map object (same structure as create response)
```

#### 5. Delete Map

```
DELETE /api/maps/{id}
Authorization: Bearer {token}

Response: 200 OK with message "Map deleted successfully"

Note: Verifies user ownership before deletion.
```

#### 6. Get All User Maps

```
GET /api/maps
Authorization: Bearer {token}

Response: Array of all maps belonging to authenticated user
```

### Backend Data Model

Your `MapData` entity should have these fields:

```java
@Entity
@Table(name = "maps")
public class MapData {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "trip_id")
    private Trip trip;

    @Column(nullable = false)
    private String provider; // "openrouteservice", "openstreetmap", etc.

    @Column(columnDefinition = "TEXT")
    private String waypoints; // JSON array of waypoint objects

    private String distance; // Total distance in meters (as string)

    private String duration; // Total duration in seconds (as string)

    private String location; // First waypoint name for display

    @Column(columnDefinition = "TEXT", nullable = false)
    private String rawPayload; // Complete map state as JSON

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;
}
```

### Backend Controller Example

Reference the provided `MapController.java`:

```java
@RestController
@RequestMapping("/api")
@CrossOrigin(originPatterns = "*")
public class MapController {

    @PostMapping("/trips/{tripId}/maps")
    public ResponseEntity<?> createMap(
        @PathVariable Long tripId,
        @Valid @RequestBody CreateMapRequest request) {
        // Authenticate user
        // Validate request
        // Save map to database
        // Return MapResponse
    }

    @GetMapping("/trips/{tripId}/maps")
    public ResponseEntity<?> getMapsByTrip(@PathVariable Long tripId) {
        // Authenticate user
        // Fetch maps for trip
        // Return list of MapResponse
    }

    // ... other endpoints
}
```

### Frontend Implementation

The frontend uses three key files for backend integration:

1. **`src/services/apiMap.ts`**:

   - Handles all HTTP calls to backend `/api/maps` endpoints
   - Converts between frontend `MapState` and backend `MapResponse`
   - Uses axios with authentication
   - Functions: `createMap`, `getMapsByTrip`, `updateMap`, `deleteMap`, etc.

2. **`src/hooks/useMap.ts`**:

   - Custom React hook for map state management
   - Provides loading states, error handling
   - Exposes CRUD operations to components
   - Returns: `{ maps, currentMap, loading, error, createMap, updateMap, ... }`

3. **`src/components/maps/RoutePlanner.tsx`**:

   - Main UI component for route planning
   - Save/Load buttons with modal interface
   - Integrates with useMap hook
   - Displays success/error messages
   - Auto-loads maps on component mount

4. **`src/types/map.ts`**:
   - TypeScript interfaces for map data
   - `MapData`, `CreateMapRequest`, `MapResponse`, `MapState`
   - Ensures type safety across frontend

### No Fallback Strategy

Unlike the booking system, maps **require backend integration** to function:

```
Primary:   Backend Database (required for save/load)
            ↓ (if backend fails)
Behavior:  Error message displayed, maps cannot be saved
```

This ensures data consistency and prevents loss of map data. Users receive clear error messages if the backend is unavailable.

## Data Structure

### What Gets Saved

The complete map state is serialized and stored in `rawPayload`:

```json
{
  "waypoints": [
    {
      "id": "waypoint_1704450000000",
      "name": "London, UK",
      "lat": 51.5074,
      "lng": -0.1278,
      "order": 0
    },
    {
      "id": "waypoint_1704450060000",
      "name": "Paris, France",
      "lat": 48.8566,
      "lng": 2.3522,
      "order": 1
    }
  ],
  "routeInfo": {
    "totalDistance": 450000,
    "totalDuration": 18000,
    "instructions": [
      "Head south on A1",
      "Take the ferry to Calais",
      "Continue on A1 to Paris"
    ]
  },
  "provider": "openrouteservice"
}
```

### Field Descriptions

- **provider**: Route calculation service used ("openrouteservice", "fallback")
- **waypoints**: JSON string containing array of waypoint objects with coordinates
- **distance**: Total route distance in meters (stored as string for precision)
- **duration**: Total route duration in seconds (stored as string)
- **location**: Name of first waypoint (used for display in lists)
- **rawPayload**: Complete JSON serialization of MapState object

## Usage Examples

### Basic Implementation

```tsx
import RoutePlanner from "./components/maps/RoutePlanner";
import { useTheme } from "./context/ThemeContext";

function TripDetails({ trip, activities }) {
  const { theme } = useTheme();

  return (
    <RoutePlanner
      theme={theme}
      tripId={trip.tripId} // Required for backend persistence
      tripDestination={trip.destination}
      tripDestinationCoords={trip.destinationCoords}
      activities={activities}
      onRouteUpdate={(waypoints) => {
        console.log("Route updated:", waypoints);
      }}
    />
  );
}
```

### Using the useMap Hook Directly

```tsx
import { useMap } from "./hooks/useMap";
import { MapState } from "./types/map";

function CustomMapComponent({ tripId }) {
  const { maps, loading, error, createMap, loadMapsByTrip } = useMap();

  useEffect(() => {
    loadMapsByTrip(tripId);
  }, [tripId]);

  const handleSave = async () => {
    const mapState: MapState = {
      waypoints: [
        /* ... */
      ],
      routeInfo: {
        /* ... */
      },
      provider: "openrouteservice",
    };

    const saved = await createMap(tripId, mapState);
    if (saved) {
      console.log("Map saved with ID:", saved.id);
    }
  };

  return (
    <div>
      {loading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}
      {maps.map((map) => (
        <div key={map.id}>{map.location}</div>
      ))}
    </div>
  );
}
```

## Error Handling

The system includes comprehensive error handling:

### Frontend Errors

- **No Trip ID**: Save/Load buttons hidden with warning message
- **Authentication Failed**: Redirects to login page
- **Network Error**: Clear error message displayed to user
- **Invalid Map Data**: Validation errors shown before save attempt

### Backend Errors

- **401 Unauthorized**: Token expired or invalid
- **403 Forbidden**: User doesn't own the map
- **404 Not Found**: Map or trip doesn't exist
- **400 Bad Request**: Invalid data format or missing required fields
- **500 Internal Server Error**: Database or server issues

### User Feedback

All errors are displayed with clear, actionable messages:

```tsx
{
  mapError && <p className="text-xs mt-1 text-red-500">Error: {mapError}</p>;
}

{
  showSaveSuccess && (
    <p className="text-xs mt-1 text-green-500">✓ Map saved successfully!</p>
  );
}
```

## Performance Considerations

### Route Calculation

- **Debounced**: Route recalculation triggered after waypoint changes
- **Async**: Non-blocking route calculations
- **Cached**: Route info stored in state to avoid redundant API calls

### Map Rendering

- **Lazy Loading**: Maps load only when visible
- **Optimized Tiles**: Uses efficient OpenStreetMap tile servers
- **Bounds Fitting**: Automatically adjusts zoom to show all waypoints

### Backend Calls

- **Minimal Requests**: Only saves when user explicitly clicks Save/Update
- **Batch Loading**: Loads all trip maps in single request
- **JWT Refresh**: Automatic token refresh prevents failed requests

## Security

### Authentication

- All API endpoints require valid JWT token
- Token stored in localStorage and sent via Authorization header
- Automatic token refresh on 401 responses

### Authorization

- Backend verifies user ownership before returning/modifying maps
- Trip association validated on creation
- User can only access their own maps

### Data Validation

- Frontend validates data before sending to backend
- Backend validates all requests with `@Valid` annotation
- Required fields enforced (provider, rawPayload)

## Future Enhancements

Potential improvements:

- **Map Sharing**: Share maps with other trip participants
- **Multiple Named Maps**: Add titles/descriptions to differentiate maps
- **Export Features**: Export routes to GPX, KML formats
- **Offline Support**: Cache map tiles and route data
- **Real-Time Optimization**: AI-powered route suggestions
- **Traffic Integration**: Real-time traffic data for route planning
- **Booking Integration**: Link waypoints to saved bookings
- **Photo Attachments**: Attach photos to waypoints
- **Notes/Comments**: Add notes to specific stops
- **Print-Friendly Views**: Printable itineraries with maps

## Troubleshooting

### Maps Not Saving

1. Check backend is running at correct URL
2. Verify JWT token is valid (check localStorage)
3. Ensure tripId is passed to RoutePlanner component
4. Check browser console for API errors
5. Verify backend endpoints are implemented

### Maps Not Loading

1. Check network tab for failed API requests
2. Verify backend returns empty array [] not 404 for no maps
3. Check user authentication status
4. Verify trip exists and user has access

### Route Not Calculating

1. Check OpenRouteService API key is valid (if using custom key)
2. Verify waypoints have valid coordinates
3. Check browser console for API errors
4. System will fallback to straight-line calculation if API fails

### Location Search Not Working

1. Verify internet connection (uses Nominatim)
2. Check rate limiting (1 request/second)
3. Try more specific search terms
4. Uses free OpenStreetMap service (no API key needed)
