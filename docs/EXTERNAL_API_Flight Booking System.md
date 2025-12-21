# External API Flight Booking System

This file explains how to configure external APIs for flight and hotel booking integration. The system uses **real Amadeus API data only** with comprehensive **flight price comparison** and **best price recommendations**. All bookings are **persisted to the backend database** for reliable storage.

## ✨ Features

### Smart Price Comparison

- **Best Price Detection**: Automatically identifies and highlights the cheapest flights
- **Price Ranking**: Shows how each flight compares to others (e.g., "#1 of 8 options")
- **Savings Calculator**: Displays how much more expensive each option is vs the best price
- **Direct vs Connecting**: Clear visual indicators for direct flights and stops

### Backend Integration

- **Persistent Storage**: All saved bookings are stored in the backend database
- **Trip Association**: Bookings are linked to specific trips via `tripId`
- **Automatic Sync**: Frontend automatically saves to backend when users bookmark flights/hotels
- **Fallback Support**: LocalStorage fallback if backend is temporarily unavailable
- **RESTful API**: Clean API endpoints for CRUD operations on bookings

### Enhanced User Experience

- **Real API Data Only**: No mock/dummy data - only authentic Amadeus flight and hotel data
- **Dashboard Integration**: Quick flight search directly from the main dashboard
- **Smart Location Mapping**: Converts city names (London, Paris) to IATA codes (LON, PAR)
- **Visual Price Badges**: Green "BEST PRICE" badges and orange savings indicators
- **Detailed Flight Info**: Departure/arrival times, aircraft type, cabin class, fare basis
- **Seat Availability Warnings**: Red alerts when few seats remain

## Getting Started

### Required Setup:

1. **Get free Amadeus API credentials** (see setup section above)
2. Create `.env` file in project root
3. Add your API keys to `.env`
4. Restart the development server
5. Start making real flight and hotel searches!

### Testing the System:

1. **Flight Search Example**:

   - From: "London" (auto-converts to LON)
   - To: "Paris" (auto-converts to PAR)
   - Date: Any future date
   - Result: Real flight options from Amadeus API

2. **Hotel Search Example**:

   - City: "New York" (auto-converts to NYC)
   - Dates: Any future check-in/out dates
   - Result: Real hotel options from Amadeus API

3. **Test API Limits**:
   - Monitor usage in the built-in API usage monitor
   - See remaining calls: flights (20), hotels (15), locations (50)
   - Experience limit behavior when daily quotas are reached

## API Setup

### Amadeus Test API (Required for All Features)

- **Website**: https://developers.amadeus.com/
- **Free Tier**: 1,000 requests/month
- **Features**: Real flight and hotel data with Price Comparison
- **Data**: Test environment (realistic data structure, safe for development)

#### Setup Steps (Required):

1. Create account at https://developers.amadeus.com/
2. Create a new app in your dashboard
3. Copy your Client ID and Client Secret
4. Add to your `.env` file:
   ```
   REACT_APP_AMADEUS_CLIENT_ID=your_client_id_here
   REACT_APP_AMADEUS_CLIENT_SECRET=your_client_secret_here
   ```

**Note**: API credentials are required for the booking system to function. Without them, searches will fail with clear error messages.

## Configuration

The app uses real Amadeus API data with enhanced price analysis and strict daily usage limits:

### Daily Usage Limits (Enforced)

- **Flights**: 20 searches per day
- **Hotels**: 15 searches per day
- **Locations**: 50 searches per day

### Behavior When Limits Reached

⚠️ **Important Change**: The system no longer uses mock/dummy data as fallback.

- **When daily limits are reached**: Search stops with clear error message
- **When API fails**: Search fails with specific error details
- **When no API keys**: System displays configuration error

**Error Messages You'll See:**

- `"Daily API limit reached for flights. Please try again tomorrow."`
- `"API credentials not configured. Please contact administrator."`
- `"Flight search failed: 400 Bad Request"`

### Environment Variables

```bash
# Amadeus API credentials (required for functionality)
REACT_APP_AMADEUS_CLIENT_ID=your_client_id
REACT_APP_AMADEUS_CLIENT_SECRET=your_client_secret
```

**Note**: `REACT_APP_USE_MOCK_BOOKING` environment variable has been removed. The system now exclusively uses real API data.

## Current Implementation: Real API Data Only

The booking system now operates with **real Amadeus API data exclusively**:

### ✅ What Works:

- **Real flight and hotel searches** using Amadeus test API
- **Authentic data structure** with actual flight routes and hotel availability
- **Best price detection and ranking** system on real data
- **Smart city-to-IATA conversion** (London → LON, Paris → PAR, etc.)
- **Visual price badges and savings** indicators
- **Comprehensive location mapping** for 40+ major cities
- **Detailed error handling** with specific user feedback

### ❌ What Happens Without API Keys:

- **Flight searches fail** with clear error messages
- **Hotel searches fail** with configuration warnings
- **No fallback data** - system encourages proper API setup
- **Transparent feedback** about missing credentials or exceeded limits

### Smart Features:

- **City Name Support**: Enter "London" or "Paris" - automatically converts to LON/PAR
- **Airport Code Support**: LHR, CDG, JFK work directly
- **40+ City Mappings**: Major European, US, and international cities supported
- **UK Cities Included**: Manchester, Birmingham, Edinburgh, Glasgow, etc.

### Error Prevention:

- **Input validation** prevents invalid searches
- **Date validation** ensures logical travel dates
- **Passenger limits** enforce realistic booking scenarios
- **Clear user feedback** for all error conditions

## Backend Integration Architecture

### Data Flow

1. **User searches for flights/hotels** → Amadeus API (frontend)
2. **User saves a booking option** → Backend API (POST `/api/bookings`)
3. **Backend stores** → Database with full Amadeus response
4. **User views saved bookings** → Backend API (GET `/api/bookings/trip/{tripId}`)

### Backend API Endpoints Required

Your backend should implement these endpoints:

#### 1. Create Booking

```
POST /api/trips/{tripId}/bookings
Content-Type: application/json
Authorization: Bearer {token}

Request Body:
{
  "tripId": 123,
  "bookingType": "FLIGHT",  // or "HOTEL"
  "provider": "Amadeus",
  "bookingReference": "temp_1234567890_abc",
  "price": 120.50,
  "currency": "EUR",
  "searchParams": "{\"dates\":{\"from\":\"2026-01-10\"},\"location\":{\"from\":\"LON\",\"to\":\"PAR\"}}",
  "rawPayload": "{...full Amadeus API response...}"
}

Response:
{
  "id": 456,
  "bookingType": "FLIGHT",
  "provider": "Amadeus",
  "price": 120.50,
  "currency": "EUR",
  "searchParams": "...",
  "rawPayload": "...",
  "createdDate": "2025-12-21T10:30:00Z"
}
```

#### 2. Get Bookings by Trip

```
GET /api/trips/{tripId}/bookings
Authorization: Bearer {token}

Response:
[
  {
    "id": 456,
    "bookingType": "FLIGHT",
    "provider": "Amadeus",
    "price": 120.50,
    "currency": "EUR",
    "searchParams": "...",
    "rawPayload": "...",
    "createdDate": "2025-12-21T10:30:00Z"
  }
]

Note: Should return empty array [] or 404 if no bookings exist. Frontend handles both gracefully.
```

    "searchParams": "...",
    "rawPayload": "...",
    "createdDate": "2025-12-21T10:30:00Z"

}
]

```

#### 3. Get Single Booking

```

GET /api/bookings/{bookingId}
Authorization: Bearer {token}

Response: Same as create booking response

```

#### 4. Delete Booking

```

DELETE /api/bookings/{bookingId}
Authorization: Bearer {token}

Response: 204 No Content

````

### Backend Data Model

Your `Booking` entity should have these fields:

```java
@Entity
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "trip_id")
    private Trip trip;

    @Enumerated(EnumType.STRING)
    private BookingType bookingType; // FLIGHT, HOTEL, OTHER

    private String provider; // "Amadeus"

    private String bookingReference;

    private BigDecimal price;

    private String currency;

    @Column(columnDefinition = "TEXT")
    private String searchParams; // JSON string

    @Column(columnDefinition = "TEXT")
    private String rawPayload; // Full Amadeus response JSON

    @CreatedDate
    private LocalDateTime createdDate;
}
````

### Frontend Implementation

The frontend uses three key files for backend integration:

1. **`src/services/apiBooking.ts`**:

   - Handles all HTTP calls to backend `/api/bookings` endpoints
   - Converts between frontend `SavedBookingOption` and backend `BookingResponse`
   - Uses axios with authentication

2. **`src/components/bookings/externalBookingService.ts`**:

   - Manages Amadeus API calls (flights, hotels, locations)
   - Uses `apiBooking` service to persist bookings to backend
   - Implements fallback to localStorage if backend is unavailable

3. **`src/types/booking.ts`**:
   - Defines TypeScript interfaces for bookings
   - Includes `backendId` field to track synced bookings

### Fallback Strategy

The system implements a **graceful degradation** pattern:

```
Primary:   Backend Database (persistent, reliable)
            ↓ (if backend fails)
Fallback:  LocalStorage (temporary, client-side only)
```

This ensures users can still save bookings even if the backend is temporarily down, though they'll only persist locally until the backend is available again.
