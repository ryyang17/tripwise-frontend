# Externe API Vlucht- en Hotelboeking Systeem

> **Vervallen:** het zoeken naar vluchten en hotels via Amadeus is uit de frontend verwijderd.
> Alleen opgeslagen boekingen bekijken en beheren werkt nog. Zet nooit een API-secret in een
> `REACT_APP_`-variabele: die komt leesbaar in de browser terecht.

Dit document legt uit hoe je externe APIs configureert voor de integratie van vlucht- en hotelboeking in de TripWise applicatie. Het systeem gebruikt **uitsluitend echte Amadeus API data** met uitgebreide **vluchtprijsvergelijking** en **beste prijs aanbevelingen**. Alle boekingen worden **opgeslagen in de backend database** voor betrouwbare opslag met localStorage als fallback.

## ✨ Functionaliteiten

### Slimme Prijsvergelijking

- **Beste Prijs Detectie**: Identificeert en benadrukt automatisch de goedkoopste vluchten
- **Prijs Ranking**: Toont hoe elke vlucht zich verhoudt tot anderen (bijv. "#1 van 8 opties")
- **Besparingsberekening**: Geeft weer hoeveel duurder elke optie is t.o.v. de beste prijs
- **Direct vs Overstappen**: Duidelijke visuele indicatoren voor directe vluchten en tussenstops

### Backend Integratie met Fallback

- **Persistente Opslag**: Alle opgeslagen boekingen worden bewaard in de backend database
- **Trip Koppeling**: Boekingen zijn gekoppeld aan specifieke trips via `tripId`
- **Automatische Synchronisatie**: Frontend slaat automatisch op naar backend wanneer gebruikers vluchten/hotels bewaren
- **Intelligente Fallback**: LocalStorage fallback als backend tijdelijk niet beschikbaar is
- **RESTful API**: Nette API endpoints voor CRUD operaties op boekingen
- **Foutafhandeling**: Systeem blijft werken ook als backend offline is (met beperkte functionaliteit)

### Gebruikerservaring

- **Alleen Echte API Data**: Geen mock/dummy data - alleen authentieke Amadeus vlucht- en hoteldata
- **Dashboard Integratie**: Snel vluchten zoeken direct vanuit het hoofddashboard
- **Slimme Locatie Mapping**: Converteert stedennamen (London, Paris) naar IATA codes (LON, PAR)
- **40+ Steden Ondersteund**: Inclusief alle grote Europese steden en UK locaties
- **Visuele Prijs Badges**: Groene "BESTE PRIJS" badges en oranje besparingsindicatoren
- **Gedetailleerde Vluchtinfo**: Vertrek/aankomsttijden, vliegtuigtype, cabineklasse, fare basis
- **Beschikbaarheid Waarschuwingen**: Rode alerts wanneer weinig stoelen beschikbaar zijn

## Aan de Slag

### Vereiste Setup:

1. **Verkrijg gratis Amadeus API credentials** (zie setup sectie hieronder)
2. Creëer een `.env` bestand in de project root
3. Voeg je API keys toe aan `.env`
4. Herstart de development server
5. Begin met zoeken naar echte vluchten en hotels!

### Het Systeem Testen:

1. **Vlucht Zoeken Voorbeeld**:
   - Van: "London" (converteert automatisch naar LON)
   - Naar: "Paris" (converteert automatisch naar PAR)
   - Datum: Elke toekomstige datum
   - Resultaat: Echte vluchtopties van Amadeus API

2. **Hotel Zoeken Voorbeeld**:
   - Stad: "New York" (converteert automatisch naar NYC)
   - Data: Elke toekomstige check-in/out data
   - Resultaat: Echte hotelopties van Amadeus API

3. **API Limieten Testen**:
   - Monitor gebruik met de ingebouwde API usage monitor
   - Bekijk resterende calls: vluchten (20), hotels (15), locaties (50)
   - Ervaar limit gedrag wanneer dagelijkse quota bereikt zijn

## API Setup

### Amadeus Test API (Vereist voor Alle Functionaliteiten)

- **Website**: https://developers.amadeus.com/
- **Gratis Tier**: 1,000 requests/maand
- **Functionaliteiten**: Echte vlucht- en hoteldata met Prijsvergelijking
- **Data**: Test omgeving (realistische data structuur, veilig voor development)

#### Setup Stappen (Vereist):

1. Maak een account aan op https://developers.amadeus.com/
2. Creëer een nieuwe app in je dashboard
3. Kopieer je Client ID en Client Secret
4. Voeg toe aan je `.env` bestand:
   ```env
   REACT_APP_AMADEUS_CLIENT_ID=your_client_id
   REACT_APP_AMADEUS_CLIENT_SECRET=your_client_secret
   ```

## Configuratie

De applicatie gebruikt echte Amadeus API data met geavanceerde prijsanalyse en strikte dagelijkse gebruikslimieten:

### Dagelijkse Gebruikslimieten (Afgedwongen)

- **Vluchten**: 20 zoekopdrachten per dag
- **Hotels**: 15 zoekopdrachten per dag
- **Locaties**: 50 zoekopdrachten per dag

Deze limieten worden lokaal bijgehouden in de browser (localStorage) en resetten elke dag automatisch.

### Gedrag bij Bereiken van Limieten

⚠️ **Belangrijk**: Het systeem gebruikt geen mock/dummy data als fallback.

- **Bij dagelijkse limiet bereikt**: Zoeken stopt met duidelijke foutmelding
- **Bij API fout**: Zoeken faalt met specifieke foutdetails
- **Zonder API keys**: Systeem toont configuratie fout

**Foutmeldingen die je ziet:**

- `"Cannot search flights: API credentials missing or daily limit reached"`
- `"Amadeus API credentials not configured"`
- `"Failed to authenticate with Amadeus API"`

## Huidige Implementatie: Alleen Echte API Data

Het boekingssysteem werkt met **uitsluitend echte Amadeus API data**:

### ✅ Wat Werkt:

- **Echte vlucht- en hotelzoekopdrachten** via Amadeus test API
- **Authentieke datastructuur** met werkelijke vluchtroutes en hotelbeschikbaarheid
- **Beste prijs detectie en ranking** systeem op echte data
- **Slimme stad-naar-IATA conversie** (London → LON, Paris → PAR, etc.)
- **Visuele prijs badges en besparingen** indicatoren
- **Uitgebreide locatie mapping** voor 40+ grote steden wereldwijd
- **Gedetailleerde foutafhandeling** met specifieke gebruikersfeedback
- **Backend database opslag** met localStorage fallback

### ❌ Wat Gebeurt Zonder API Keys:

- **Vluchtzoekopdrachten falen** met duidelijke foutmeldingen
- **Hotelzoekopdrachten falen** met configuratiewaarschuwingen
- **Geen fallback data** - systeem moedigt correcte API setup aan
- **Transparante feedback** over ontbrekende credentials of overschreden limieten

### Slimme Functionaliteiten:

- **Stadsnaam Ondersteuning**: Voer "London" of "Paris" in - converteert automatisch naar LON/PAR
- **Luchthaven Code Ondersteuning**: LHR, CDG, JFK, AMS werken direct
- **40+ Stad Mappings**: Grote Europese, Amerikaanse en internationale steden ondersteund
- **UK Steden Inbegrepen**: Manchester, Birmingham, Edinburgh, Glasgow, Liverpool, Bristol, Leeds, Newcastle, Belfast, Cardiff, etc.
- **Nederlandse Steden**: Amsterdam (AMS) ondersteund

### Foutpreventie:

- **Input validatie** voorkomt ongeldige zoekopdrachten
- **Datum validatie** zorgt voor logische reisdata
- **Passagiers limieten** dwingen realistische boekingsscenario's af
- **Duidelijke gebruikersfeedback** voor alle foutcondities

## Backend Integratie Architectuur

### Data Flow met Fallback Strategie

1. **Gebruiker zoekt vluchten/hotels** → Amadeus API (frontend)
2. **Gebruiker bewaart een boekingsoptie** → Backend API (POST `/api/trips/{tripId}/bookings`)
3. **Backend slaat op** → Database met volledige Amadeus response
4. **Gebruiker bekijkt opgeslagen boekingen** → Backend API (GET `/api/trips/{tripId}/bookings`)
5. **Als backend offline** → Automatische fallback naar localStorage

### Fallback Mechanisme

Het systeem implementeert een **graceful degradation** patroon:

```

Primair: Backend Database (persistent, betrouwbaar, multi-device sync)
↓ (indien backend faalt)
Fallback: LocalStorage (tijdelijk, client-side, alleen dit apparaat)

```

Dit zorgt ervoor dat gebruikers boekingen kunnen blijven opslaan zelfs als de backend tijdelijk down is.

### Backend API Endpoints

```
POST /api/trips/{tripId}/bookings     # Boeking aanmaken
GET /api/trips/{tripId}/bookings      # Boekingen ophalen
DELETE /api/bookings/{bookingId}      # Boeking verwijderen
```

### Backend Data Model

Belangrijkste velden in je `Booking` entity:

```java
@Entity
public class Booking {
    private Long id;
    private Trip trip;
    private BookingType bookingType;  // FLIGHT, HOTEL
    private String provider;  // "Amadeus"
    private BigDecimal price;
    private String currency;
    private String searchParams;  // JSON
    private String rawPayload;    // Volledige Amadeus data
    private LocalDateTime createdDate;
}
```

### Frontend Implementatie

**Drie belangrijke bestanden:**

1. `src/services/apiBooking.ts` - Backend HTTP calls
2. `src/components/bookings/externalBookingService.ts` - Amadeus API & opslag
3. `src/types/booking.ts` - TypeScript interfaces

**Opslag Strategie:**

```
Backend Database (primair) → LocalStorage (fallback)
```
