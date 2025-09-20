'use client';

import { useState } from 'react';
import { Button } from './ui/Button';
import { Location } from '@/types';
import { getCurrentLocation, reverseGeocode } from '@/lib/utils';

interface LocationCaptureProps {
  onLocationCapture: (location: Location) => void;
  disabled?: boolean;
}

export function LocationCapture({ onLocationCapture, disabled }: LocationCaptureProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState<Location | null>(null);

  const captureLocation = async () => {
    setIsLoading(true);
    try {
      const position = await getCurrentLocation();
      const { latitude, longitude } = position.coords;
      
      // Get address (mock implementation)
      const address = await reverseGeocode(latitude, longitude);
      
      const locationData: Location = {
        latitude,
        longitude,
        address,
      };
      
      setLocation(locationData);
      onLocationCapture(locationData);
    } catch (error) {
      console.error('Error capturing location:', error);
      alert('Failed to capture location. Please ensure location services are enabled.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <Button
        onClick={captureLocation}
        disabled={disabled || isLoading}
        className="w-full"
        variant="outline"
      >
        {isLoading ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
            Getting Location...
          </>
        ) : (
          <>
            📍 Capture Location
          </>
        )}
      </Button>
      
      {location && (
        <div className="bg-green-50 border border-green-200 rounded-md p-3">
          <p className="text-sm font-medium text-green-800">Location Captured</p>
          <p className="text-xs text-green-600 mt-1">
            {location.address || `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`}
          </p>
        </div>
      )}
    </div>
  );
}