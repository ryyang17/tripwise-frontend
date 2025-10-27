# External API Configuration

This file explains how to configure external APIs for flight and hotel booking integration.

## Free API Setup (Recommended for Development)

### 1. Amadeus Test API (Free Tier)

- **Website**: https://developers.amadeus.com/
- **Free Limit**: 1,000 requests/month
- **Features**: Flights, Hotels, Airport/City search
- **Data**: Test data (realistic but not real-time)

#### Setup Steps:

1. Create account at https://developers.amadeus.com/
2. Create a new app in your dashboard
3. Copy your Client ID and Client Secret
4. Add to your `.env` file:
   ```
   REACT_APP_AMADEUS_CLIENT_ID=your_client_id_here
   REACT_APP_AMADEUS_CLIENT_SECRET=your_client_secret_here
   REACT_APP_USE_MOCK_BOOKING=false
   ```


## Current Configuration

The app currently has these built-in safeguards:

### Daily Usage Limits (Conservative)

- **Flights**: 20 searches per day
- **Hotels**: 15 searches per day
- **Locations**: 50 searches per day

### Automatic Fallback

- When limits are reached → Uses demo data
- When API fails → Uses demo data
- When no API keys → Uses demo data

### Environment Variables

```bash
# Set to false to use real APIs (when you have keys)
REACT_APP_USE_MOCK_BOOKING=true

# Amadeus API credentials (free tier)
REACT_APP_AMADEUS_CLIENT_ID=your_client_id
REACT_APP_AMADEUS_CLIENT_SECRET=your_client_secret

# Alternative: AviationStack API key (free tier)
REACT_APP_AVIATIONSTACK_KEY=your_key
```

## Demo Mode (Current Default)

The app currently runs in demo mode with:

- ✅ Realistic flight and hotel data
- ✅ All features working
- ✅ No API costs
- ✅ No rate limits
- ✅ Perfect for development/testing

## Switching to Real Data

1. Get free API credentials (see above)
2. Create `.env` file in project root
3. Add your API keys
4. Set `REACT_APP_USE_MOCK_BOOKING=false`
5. Restart the development server

## Usage Monitor

The app includes a built-in usage monitor that:

- ✅ Tracks daily API usage
- ✅ Shows remaining calls
- ✅ Warns when limits are low
- ✅ Automatically falls back to demo data

## Cost-Free Development

You can develop and test the entire booking system without any costs:

- All demo data is realistic and comprehensive
- All UI features work identically
- No API registration required
- No usage limits in demo mode

## Production Considerations

For production use, consider:

- Amadeus Production API (paid tiers available)
- Higher rate limits
- Real-time data
- Additional features (booking confirmation, etc.)
