// Free route planning service using OpenRouteService
// Sign up at https://openrouteservice.org/ for free API key (5000 requests/day)

interface RoutePoint {
  lat: number;
  lng: number;
}

interface RouteResponse {
  coordinates: [number, number][];
  distance: number; // in meters
  duration: number; // in seconds
  instructions?: string[];
}

export class RouteService {
  private static readonly API_KEY = process.env.REACT_APP_OPENROUTE_API_KEY || 'demo'; // demo key for testing
  private static readonly BASE_URL = 'https://api.openrouteservice.org/v2';

  /**
   * Calculate route between multiple waypoints
   */
  static async calculateRoute(waypoints: RoutePoint[]): Promise<RouteResponse | null> {
    if (waypoints.length < 2) {
      return null;
    }

    try {
      // Convert waypoints to OpenRouteService format [lng, lat]
      const coordinates = waypoints.map(wp => [wp.lng, wp.lat]);

      const response = await fetch(`${this.BASE_URL}/directions/driving-car`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json, application/geo+json, application/gpx+xml, img/png; charset=utf-8',
          'Authorization': this.API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coordinates,
          instructions: true,
          units: 'km'
        })
      });

      if (!response.ok) {
        console.warn('OpenRouteService API error, falling back to simple line calculation');
        return this.createFallbackRoute(waypoints);
      }

      const data = await response.json();
      const route = data.routes[0];

      console.log('Using OpenRouteService API route:', {
        distance: route.summary.distance,
        duration: route.summary.duration
      });

      return {
        coordinates: route.geometry.coordinates.map((coord: [number, number]) => [coord[1], coord[0]]), // Convert back to [lat, lng]
        distance: route.summary.distance * 1000, // Convert km to meters
        duration: route.summary.duration,
        instructions: route.segments?.flatMap((segment: any) => 
          segment.steps?.map((step: any) => step.instruction) || []
        )
      };
    } catch (error) {
      console.error('Route calculation error:', error);
      return this.createFallbackRoute(waypoints);
    }
  }

  /**
   * Fallback route - simple straight lines between points
   */
  private static createFallbackRoute(waypoints: RoutePoint[]): RouteResponse {
    const coordinates: [number, number][] = waypoints.map(wp => [wp.lat, wp.lng]);
    
    // Calculate approximate distance and duration
    let totalDistance = 0;
    for (let i = 0; i < waypoints.length - 1; i++) {
      const dist = this.calculateDistance(waypoints[i], waypoints[i + 1]);
      totalDistance += dist;
    }

    const duration = (totalDistance / 1000) * 60 * 2.4; // 25 km/h average (2.5km = 6min)
    
    console.log('Using fallback route calculation:', {
      distance: totalDistance,
      duration: duration,
      note: 'Based on straight-line distance at 25 km/h average (2.5km = 6min)'
    });

    return {
      coordinates,
      distance: totalDistance,
      duration: duration,
      instructions: ['Follow the route as indicated on the map']
    };
  }

  /**
   * Calculate distance between two points using Haversine formula
   */
  private static calculateDistance(point1: RoutePoint, point2: RoutePoint): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = point1.lat * Math.PI / 180;
    const φ2 = point2.lat * Math.PI / 180;
    const Δφ = (point2.lat - point1.lat) * Math.PI / 180;
    const Δλ = (point2.lng - point1.lng) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  /**
   * Format distance for display
   */
  static formatDistance(meters: number): string {
    if (meters < 1000) {
      return `${Math.round(meters)} m`;
    }
    return `${(meters / 1000).toFixed(1)} km`;
  }

  /**
   * Format duration for display
   */
  static formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }
}