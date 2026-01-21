# Map Integratie

Uitleg hoe de kaartfunctionaliteit werkt in deze React app.

## Wat doet het?

- Gebruikers kunnen routes plannen met meerdere waypoints (tussenstops)
- Routes worden berekend met OpenRouteService API (gratis, tot 5000 requests/dag)
- Alles wordt opgeslagen in de backend database per trip
- Leaflet wordt gebruikt voor de kaartweergave

## Configuratie (.env bestand)

```bash
# Backend URL (default: https://tripwise-8w47.onrender.com)
REACT_APP_API_URL=https://tripwise-8w47.onrender.com

# OpenRouteService key (optioneel, default: 'demo')
REACT_APP_OPENROUTE_API_KEY=demo
```

**Let op**: De app gebruikt standaard een demo key. Voor productie, maak een gratis account op https://openrouteservice.org/

## Belangrijkste bestanden

- [src/components/maps/RoutePlanner.tsx](../src/components/maps/RoutePlanner.tsx) - Hoofdcomponent voor route planning
- [src/components/maps/LeafletMapComponent.tsx](../src/components/maps/LeafletMapComponent.tsx) - Kaartweergave met Leaflet
- [src/hooks/useMap.ts](../src/hooks/useMap.ts) - Custom hook voor opslaan/laden (CRUD operaties)
- [src/services/apiMap.ts](../src/services/apiMap.ts) - Backend communicatie via axios
- [src/services/routeService.ts](../src/services/routeService.ts) - OpenRouteService integratie
- [src/types/map.ts](../src/types/map.ts) - TypeScript interfaces

## Hoe werkt het?

### Flow:

1. Gebruiker maakt route → Frontend state (waypoints + route info)
2. Klik op Save → `POST /api/trips/{tripId}/maps`
3. Backend slaat op → Database (JSON format)
4. Klik op Load → `GET /api/trips/{tripId}/maps`
5. Frontend laadt → Kaart wordt hersteld

### Backend API endpoints (vereist):

```
POST   /api/trips/{tripId}/maps  - Nieuwe map opslaan
GET    /api/trips/{tripId}/maps  - Alle maps van een trip
GET    /api/maps/{id}            - Specifieke map ophalen
PUT    /api/maps/{id}            - Map updaten
DELETE /api/maps/{id}            - Map verwijderen
```

Alle endpoints vereisen JWT authenticatie via `Authorization: Bearer {token}` header.

### Request body voorbeeld:

```json
{
  "provider": "openrouteservice",
  "waypoints": "[{\"id\":\"w1\",\"name\":\"Amsterdam\",\"lat\":52.37,\"lng\":4.89,\"order\":0}]",
  "distance": "12500.5",
  "duration": "1800",
  "location": "Amsterdam",
  "rawPayload": "{...volledig map state...}"
}
```

## Data structuur (MapState interface)

```typescript
interface MapState {
  waypoints: Array<{
    id: string;
    name: string;
    lat: number;
    lng: number;
    order: number;
  }>;
  routeInfo?: {
    totalDistance: number; // in meters
    totalDuration: number; // in seconds
    instructions: string[];
  };
  provider: string; // 'openrouteservice' of 'fallback'
}
```


## Troubleshooting

**Maps worden niet opgeslagen:**

- Controleer of backend draait op de juiste URL
- Check JWT token in localStorage
- Zorg dat `tripId` wordt meegegeven aan RoutePlanner

**Route berekent niet:**

- Controleer `REACT_APP_OPENROUTE_API_KEY` in .env
- Kijk in browser console voor API errors
- Systeem valt automatisch terug op simpele berekening als API faalt

**Locatie zoeken werkt niet:**

- Check internet connectie (gebruikt gratis Nominatim API van OpenStreetMap)
- Let op rate limit (max 1 request/seconde)
- Probeer specifiekere zoektermen

## Route berekening modes

1. **Primair**: OpenRouteService API - nauwkeurige autoroutes met turn-by-turn
2. **Fallback**: Rechte-lijn berekening - als API niet beschikbaar is

Het systeem schakelt automatisch over naar fallback als de API faalt.
