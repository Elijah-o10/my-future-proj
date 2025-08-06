import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  getCurrentLocation, 
  geocodeAddress, 
  saveLocationToStorage, 
  getSavedLocation,
  type LocationData,
  type GeolocationError 
} from "@/lib/locationUtils";
import { Loader2, MapPin, Navigation } from "lucide-react";

interface LocationDetectorProps {
  onLocationUpdate: (location: LocationData) => void;
  currentLocation?: LocationData | null;
  className?: string;
}

export default function LocationDetector({ 
  onLocationUpdate, 
  currentLocation, 
  className = "" 
}: LocationDetectorProps) {
  const [isDetecting, setIsDetecting] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [manualAddress, setManualAddress] = useState("");
  const [showManualInput, setShowManualInput] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Try to load saved location on mount
    const savedLocation = getSavedLocation();
    if (savedLocation && !currentLocation) {
      onLocationUpdate(savedLocation);
    }
  }, [currentLocation, onLocationUpdate]);

  const handleAutoDetect = async () => {
    setIsDetecting(true);
    
    try {
      const location = await getCurrentLocation();
      
      // Save to localStorage for future use
      saveLocationToStorage(location);
      
      // Update parent component
      onLocationUpdate(location);
      
      toast({
        title: "Location detected",
        description: `Found you in ${location.city || location.address || 'your area'}`,
      });
    } catch (error) {
      const geoError = error as GeolocationError;
      console.error("Geolocation error:", geoError);
      
      toast({
        title: "Location detection failed",
        description: geoError.message,
        variant: "destructive",
      });
      
      // Show manual input as fallback
      setShowManualInput(true);
    } finally {
      setIsDetecting(false);
    }
  };

  const handleManualAddress = async () => {
    if (!manualAddress.trim()) {
      toast({
        title: "Address required",
        description: "Please enter a city, state, or address",
        variant: "destructive",
      });
      return;
    }

    setIsGeocoding(true);
    
    try {
      const location = await geocodeAddress(manualAddress);
      
      if (!location) {
        toast({
          title: "Address not found",
          description: "Could not find coordinates for that address. Please try a different location.",
          variant: "destructive",
        });
        return;
      }
      
      // Save to localStorage for future use
      saveLocationToStorage(location);
      
      // Update parent component
      onLocationUpdate(location);
      
      toast({
        title: "Location set",
        description: `Location set to ${location.city || location.address}`,
      });
      
      setShowManualInput(false);
      setManualAddress("");
    } catch (error) {
      console.error("Geocoding error:", error);
      toast({
        title: "Address lookup failed",
        description: "Unable to find that address. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleManualAddress();
    }
  };

  if (currentLocation) {
    return (
      <div className={`flex items-center gap-2 text-sm text-slate-600 ${className}`}>
        <MapPin className="h-4 w-4" style={{ color: 'hsl(180, 58%, 51%)' }} />
        <span>
          {currentLocation.city && currentLocation.state 
            ? `${currentLocation.city}, ${currentLocation.state}`
            : currentLocation.address || 'Location detected'
          }
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowManualInput(true)}
          className="h-auto p-1 text-xs"
          style={{ color: 'hsl(207, 69%, 22%)' }}
        >
          Change
        </Button>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {!showManualInput ? (
        <div className="space-y-3">
          <div className="text-center">
            <Button
              onClick={handleAutoDetect}
              disabled={isDetecting}
              className="btn-cta"
              style={{ background: 'hsl(28, 95%, 56%)', color: 'white' }}
            >
              {isDetecting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Detecting location...
                </>
              ) : (
                <>
                  <Navigation className="mr-2 h-4 w-4" />
                  Use my location
                </>
              )}
            </Button>
          </div>
          
          <div className="text-center">
            <Button
              variant="outline"
              onClick={() => setShowManualInput(true)}
              className="text-sm"
              style={{ borderColor: 'hsl(207, 69%, 22%)', color: 'hsl(207, 69%, 22%)' }}
            >
              Enter location manually
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="manual-address">Enter your location</Label>
            <Input
              id="manual-address"
              placeholder="City, State or full address"
              value={manualAddress}
              onChange={(e) => setManualAddress(e.target.value)}
              onKeyPress={handleKeyPress}
            />
          </div>
          
          <div className="flex gap-2">
            <Button
              onClick={handleManualAddress}
              disabled={isGeocoding || !manualAddress.trim()}
              className="flex-1"
              style={{ background: 'hsl(180, 58%, 51%)', color: 'white' }}
            >
              {isGeocoding ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Finding...
                </>
              ) : (
                "Set Location"
              )}
            </Button>
            
            <Button
              variant="outline"
              onClick={() => {
                setShowManualInput(false);
                setManualAddress("");
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
      
      <div className="text-xs text-slate-500 text-center">
        We use your location to show nearby services and products
      </div>
    </div>
  );
}