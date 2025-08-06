import { useState, useEffect, useCallback } from "react";
import { LocationData, getCurrentLocation, getSavedLocation, saveLocationToStorage } from "@/lib/locationUtils";

export function useLocation() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load saved location on mount
  useEffect(() => {
    const saved = getSavedLocation();
    if (saved) {
      setLocation(saved);
    }
  }, []);

  const detectLocation = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const newLocation = await getCurrentLocation();
      setLocation(newLocation);
      saveLocationToStorage(newLocation);
      return newLocation;
    } catch (err: any) {
      setError(err.message || "Failed to detect location");
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateLocation = useCallback((newLocation: LocationData) => {
    setLocation(newLocation);
    saveLocationToStorage(newLocation);
  }, []);

  const clearLocation = useCallback(() => {
    setLocation(null);
    localStorage.removeItem('savedLocation');
  }, []);

  return {
    location,
    isLoading,
    error,
    detectLocation,
    updateLocation,
    clearLocation,
    hasLocation: !!location
  };
}