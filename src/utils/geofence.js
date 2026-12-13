/**
 * Calculates the distance in meters between two GPS coordinates using the Haversine formula.
 */
export function calculateDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Earth's radius in meters
  const toRadians = (deg) => (deg * Math.PI) / 180;

  const phi1 = toRadians(lat1);
  const phi2 = toRadians(lat2);
  const deltaPhi = toRadians(lat2 - lat1);
  const deltaLambda = toRadians(lon2 - lon1);

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

/**
 * Promisified wrapper around the browser's Geolocation API
 */
export function getCurrentPosition(options = { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            reject(new Error('Location permission denied. Please enable GPS access in your browser settings.'));
            break;
          case error.POSITION_UNAVAILABLE:
            reject(new Error('Location information is unavailable. Try stepping closer to a window or outdoors.'));
            break;
          case error.TIMEOUT:
            reject(new Error('Location request timed out. Please try again.'));
            break;
          default:
            reject(new Error('An unknown error occurred while retrieving location.'));
        }
      },
      options
    );
  });
}

/**
 * Validates whether the user is within the allowed radius of the Secretariat
 */
export async function verifyGeofence(officeLat, officeLng, allowedRadiusMeters = 150) {
  const userPos = await getCurrentPosition();
  const distance = calculateDistanceMeters(
    userPos.latitude,
    userPos.longitude,
    officeLat,
    officeLng
  );

  return {
    isWithinFence: distance <= allowedRadiusMeters,
    distanceMeters: Math.round(distance),
    userLat: userPos.latitude,
    userLng: userPos.longitude,
    accuracyMeters: Math.round(userPos.accuracy)
  };
}