export interface LocationData {
  latitude: number;
  longitude: number;
  city?: string;
  state?: string;
  country?: string;
  address?: string;
}

export interface GeolocationError {
  code: number;
  message: string;
}

/**
 * Get user's current location using browser geolocation API
 */
export const getCurrentLocation = (): Promise<LocationData> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject({
        code: 0,
        message: "Geolocation is not supported by this browser"
      });
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 300000 // 5 minutes
    };

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Try to get address from coordinates using reverse geocoding
          const locationData = await reverseGeocode(latitude, longitude);
          resolve({
            latitude,
            longitude,
            ...locationData
          });
        } catch (error) {
          // If reverse geocoding fails, still return coordinates
          resolve({
            latitude,
            longitude
          });
        }
      },
      (error) => {
        reject({
          code: error.code,
          message: getGeolocationErrorMessage(error.code)
        });
      },
      options
    );
  });
};

/**
 * Convert coordinates to human-readable address
 */
export const reverseGeocode = async (latitude: number, longitude: number): Promise<Partial<LocationData>> => {
  try {
    // Using OpenStreetMap Nominatim API (free, no API key required)
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'ServiceMarket/1.0'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error);
    }

    return {
      city: data.address?.city || data.address?.town || data.address?.village,
      state: data.address?.state,
      country: data.address?.country,
      address: data.display_name
    };
  } catch (error) {
    console.warn('Reverse geocoding failed:', error);
    return {};
  }
};

/**
 * Convert address to coordinates
 */
export const geocodeAddress = async (address: string): Promise<LocationData | null> => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'ServiceMarket/1.0'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data || data.length === 0) {
      return null;
    }

    const result = data[0];
    return {
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
      city: result.address?.city || result.address?.town || result.address?.village,
      state: result.address?.state,
      country: result.address?.country,
      address: result.display_name
    };
  } catch (error) {
    console.error('Geocoding failed:', error);
    return null;
  }
};

/**
 * Calculate distance between two points using Haversine formula
 * Returns distance in kilometers
 */
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 100) / 100; // Round to 2 decimal places
};

/**
 * Convert distance to miles
 */
export const kilometersToMiles = (km: number): number => {
  return Math.round(km * 0.621371 * 100) / 100;
};

/**
 * Format distance for display
 */
export const formatDistance = (km: number, useMetric: boolean = true): string => {
  if (useMetric) {
    if (km < 1) {
      return `${Math.round(km * 1000)}m away`;
    }
    return `${km}km away`;
  } else {
    const miles = kilometersToMiles(km);
    if (miles < 1) {
      return `${Math.round(miles * 5280)}ft away`;
    }
    return `${miles} miles away`;
  }
};

/**
 * Get bounds for a given center point and radius
 */
export const getBounds = (
  centerLat: number,
  centerLon: number,
  radiusKm: number
): {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
} => {
  const latDelta = radiusKm / 111; // 1 degree latitude ≈ 111 km
  const lonDelta = radiusKm / (111 * Math.cos(toRadians(centerLat)));

  return {
    minLat: centerLat - latDelta,
    maxLat: centerLat + latDelta,
    minLon: centerLon - lonDelta,
    maxLon: centerLon + lonDelta
  };
};

/**
 * Helper function to convert degrees to radians
 */
const toRadians = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

/**
 * Get user-friendly error message for geolocation errors
 */
const getGeolocationErrorMessage = (code: number): string => {
  switch (code) {
    case 1:
      return "Location access denied. Please enable location permissions to find nearby services.";
    case 2:
      return "Location unavailable. Please check your connection and try again.";
    case 3:
      return "Location request timed out. Please try again.";
    default:
      return "Unable to get your location. Please try again or enter your location manually.";
  }
};

/**
 * Check if coordinates are valid
 */
export const isValidCoordinates = (lat: number, lon: number): boolean => {
  return (
    !isNaN(lat) &&
    !isNaN(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
};

/**
 * Save location to localStorage for future use
 */
export const saveLocationToStorage = (location: LocationData): void => {
  try {
    localStorage.setItem('savedLocation', JSON.stringify({
      ...location,
      timestamp: Date.now()
    }));
  } catch (error) {
    console.warn('Failed to save location to storage:', error);
  }
};

/**
 * Get saved location from localStorage
 */
export const getSavedLocation = (): LocationData | null => {
  try {
    const saved = localStorage.getItem('savedLocation');
    if (!saved) return null;

    const data = JSON.parse(saved);
    const age = Date.now() - data.timestamp;
    
    // Consider saved location stale after 24 hours
    if (age > 24 * 60 * 60 * 1000) {
      localStorage.removeItem('savedLocation');
      return null;
    }

    return {
      latitude: data.latitude,
      longitude: data.longitude,
      city: data.city,
      state: data.state,
      country: data.country,
      address: data.address
    };
  } catch (error) {
    console.warn('Failed to get saved location:', error);
    return null;
  }
};