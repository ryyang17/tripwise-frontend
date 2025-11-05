# External API Configuration & Flight Booking System

This file explains how to configure external APIs for flight and hotel booking integration. The system uses **real Amadeus API data only** with comprehensive **flight price comparison** and **best price recommendations**.

## ✨ Features

### Smart Price Comparison

- **Best Price Detection**: Automatically identifies and highlights the cheapest flights
- **Price Ranking**: Shows how each flight compares to others (e.g., "#1 of 8 options")
- **Savings Calculator**: Displays how much more expensive each option is vs the best price
- **Direct vs Connecting**: Clear visual indicators for direct flights and stops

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

