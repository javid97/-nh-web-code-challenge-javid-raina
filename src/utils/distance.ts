import type { Clinician } from "../data/clinicians";

export interface GeocodeCoordinates {
  latitude: number;
  longitude: number;
}

// Manually geocoded addresses for the bonus requirement
export const geocodes: Record<string, GeocodeCoordinates> = {
  "4120 Garfield Ave, Minneapolis, MN 55409": {
    latitude: 44.9505,
    longitude: -93.2739,
  },
  "140 104th Ln NW, Blaine MN 55448": {
    latitude: 45.1541,
    longitude: -93.6204,
  },
  "2393 Kalmia Ave, Boulder, CO 80304": {
    latitude: 40.0089,
    longitude: -105.2602,
  },
  "608 Spruce Dr, Hudson, WI 54016": {
    latitude: 44.9583,
    longitude: -92.7333,
  },
  "1727 W Highland Pkwy, St Paul, MN 55116": {
    latitude: 44.9484,
    longitude: -93.2172,
  },
  "1232 3rd St, Hudson, WI 54016": {
    latitude: 44.957,
    longitude: -92.7313,
  },
  "14173 Flagstone Trail, Apple Valley MN 55124": {
    latitude: 44.7606,
    longitude: -93.2239,
  },
  "6525 France Ave, Edina, MN, 55435": {
    latitude: 44.8774,
    longitude: -93.3667,
  },
  "835 Nicollet Mall, Minneapolis, MN 55402": {
    latitude: 44.9732,
    longitude: -93.2825,
  },
  "2716 E 82nd St, Bloomington, MN 55425": {
    latitude: 44.8354,
    longitude: -93.2425,
  },
  "400 2nd St S, Hudson, WI 54016": {
    latitude: 44.9575,
    longitude: -92.7328,
  },
  "4750 Nautilus Ct S, Boulder, CO 80301": {
    latitude: 39.9793,
    longitude: -105.2642,
  },
};

/**
 * Haversine formula to calculate the great-circle distance between two points
 * on Earth given their longitude and latitude in decimal degrees.
 * Returns distance in miles.
 */
export function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3959; // Radius of Earth in miles

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 10) / 10; // Round to 1 decimal place
}

/**
 * Calculate distance between two addresses using Haversine formula.
 * Falls back to random distance if addresses are not geocoded.
 */
export function calculateDistance(
  address1: string,
  address2: string,
  useRandom: boolean = false
): number {
  // If using random (for development/fallback), return a random distance
  if (useRandom) {
    return Math.floor(Math.random() * 100) + 1;
  }

  // Get coordinates for both addresses
  const coords1 = geocodes[address1];
  const coords2 = geocodes[address2];

  if (!coords1 || !coords2) {
    // Fallback to random if geocodes not available
    return Math.floor(Math.random() * 100) + 1;
  }

  return haversineDistance(
    coords1.latitude,
    coords1.longitude,
    coords2.latitude,
    coords2.longitude
  );
}

export interface DispatchResult {
  clinician: Clinician;
  totalDistance: number;
}

/**
 * Calculate the optimal clinician to send for a patient visit.
 * Takes into account the patient's address and whether a lab dropoff is required.
 */
export function findOptimalClinician(
  patientAddress: string,
  requiresLabDropoff: boolean,
  availableClinicians: Clinician[],
  nearestLab?: { name: string; address: string }
): DispatchResult | null {
  if (!patientAddress.trim() || availableClinicians.length === 0) {
    return null;
  }

  let bestClinician: Clinician | null = null;
  let bestDistance = Infinity;

  for (const clinician of availableClinicians) {
    let totalDistance = 0;

    if (requiresLabDropoff && nearestLab) {
      // Lab Visit: Clinician's Home → Patient's Home → Designated Lab → Clinician's Home
      const clinicianToPatient = calculateDistance(
        clinician.address,
        patientAddress
      );
      const patientToLab = calculateDistance(
        patientAddress,
        nearestLab.address
      );
      const labToClinicianHome = calculateDistance(
        nearestLab.address,
        clinician.address
      );

      totalDistance = clinicianToPatient + patientToLab + labToClinicianHome;
    } else {
      // Standard Visit: Clinician's Home → Patient's Home → Clinician's Home
      const clinicianToPatient = calculateDistance(
        clinician.address,
        patientAddress
      );
      totalDistance = clinicianToPatient * 2; // Round trip
    }

    if (totalDistance < bestDistance) {
      bestDistance = totalDistance;
      bestClinician = clinician;
    }
  }

  return bestClinician
    ? {
        clinician: bestClinician,
        totalDistance: bestDistance,
      }
    : null;
}
