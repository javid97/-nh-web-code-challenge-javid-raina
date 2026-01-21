# Clinician Dispatch Dashboard

A React-based single-page application (SPA) that helps coordinators at Nice Healthcare determine which clinician should be assigned to a home visit based on minimizing total drive time.

# Preview

https://github.com/user-attachments/assets/c00fe8bf-d9a0-4159-baa9-165132bb894a



## Features

- **Patient Address Input**: Enter any patient address
- **Lab Drop-off Toggle**: Specify whether a lab drop-off is required for the visit
- **Optimal Clinician Selection**: Algorithm finds the clinician with the shortest estimated round-trip distance
- **Distance Calculation**: Uses the Haversine formula with manually geocoded addresses to calculate "crow-flies" distances
- **Responsive Design**: Works on desktop and mobile devices

## How It Works

### 1. Distance Calculation

The application uses the **Haversine formula** to calculate great-circle distances between two geographic points:

```
a = sin²(Δlat/2) + cos(lat1) * cos(lat2) * sin²(Δlon/2)
c = 2 * atan2(√a, √(1−a))
distance = R * c
```

Where R is the radius of Earth in miles (3,959 miles).

**Geocoding**: All clinician and lab addresses have been manually geocoded to latitude/longitude coordinates for accurate distance calculations.

### 2. Clinician Selection Logic

The algorithm evaluates two visit scenarios:

#### Standard Visit (No Lab Drop-off)

- **Route**: Clinician's Home → Patient's Home → Clinician's Home
- **Total Distance**: (Distance from clinician to patient) × 2

#### Lab Visit (Lab Drop-off Required)

- **Route**: Clinician's Home → Patient's Home → Designated Lab → Clinician's Home
- **Total Distance**: (Clinician to Patient) + (Patient to Lab) + (Lab to Clinician)

The clinician with the minimum total distance is selected as optimal.

### 3. Data

#### Available Clinicians

- Barb (Minneapolis, MN)
- Isaac (Blaine, MN)
- Marisol (Boulder, CO)
- Mary (Hudson, WI)
- Shawna (St Paul, MN)
- Shelly (Hudson, WI)
- Tom (Apple Valley, MN)

#### Lab Locations

- Edina Lab (Edina, MN)
- Medical Arts Lab (Minneapolis, MN)
- Bloomington Lab (Bloomington, MN)
- Hudson Lab (Hudson, WI)
- Boulder Lab (Boulder, CO)

## Assumptions & Design Decisions

### 1. **Nearest Lab Selection**

- **Assumption**: When a lab drop-off is required, the system defaults to using **Edina Lab** as the designated lab location.
- **Reasoning**: In a production environment, the lab should be selected based on:
  - Patient location proximity
  - Lab availability/hours
  - Clinician preference
  - Lab-specific test requirements

### 2. **All Clinicians Available**

- **Assumption**: All clinicians are equally available and willing to accept any assignment.
- **Reasoning**: Real-world scheduling would require:
  - Current location tracking
  - Availability calendar
  - Clinician preferences/specializations
  - Shift schedules

### 3. **Patient Address Geocoding**

- **Assumption**: Any patient address entered by the user is assumed to be valid and will be used as provided without verification.
- **Reasoning**: In production, implement:
  - Address validation (Google Maps API)
  - Geocoding services for real-time coordinate lookup
  - Address suggestions/autocomplete
  - Error handling for invalid addresses

### 4. **Distance Calculation Accuracy**

- **Assumption**: Haversine formula provides sufficient accuracy (crow-flies distance, not actual driving routes).
- **Reasoning**: Real-world implementation should:
  - Use routing APIs (Google Maps, Mapbox, HERE)
  - Account for traffic conditions
  - Consider road-based routes vs. straight-line distance
  - Include estimated travel times

### 5. **Lab Drop-off Locations**

- **Assumption**: Only one fixed lab location is used per visit. If multiple labs are available, system selects the default.
- **Reasoning**: Should implement:
  - Nearest lab calculation based on patient location
  - Multiple lab support per visit
  - Lab availability checking

### 6. **No Historical Data**

- **Assumption**: Distance calculations do not account for historical traffic patterns, time of day, or seasonal variations.
- **Reasoning**: Production system should integrate:
  - Real-time traffic data
  - Historical traffic patterns
  - Time-of-day adjustments
  - Seasonal route variations

## Production Considerations & Limiting Factors

### Critical Issues Users Will Encounter

#### 1. **Inaccurate Distance Estimates**

- **Problem**: Haversine formula provides straight-line distances, not actual driving routes
- **Impact**: Clinician assignments could be significantly suboptimal; 20-50 mile variance possible
- **Users Experience**: Longer drive times than estimated; patient wait times; clinician burnout
- **Solution**: Integrate with Google Maps/Mapbox routing API for actual drive times

#### 2. **No Real-Time Clinician Location Tracking**

- **Problem**: System assumes all clinicians are always at their home address
- **Impact**: Clinician might be 40+ miles away on another visit
- **Users Experience**: No-shows, delayed arrivals, coordination failures
- **Solution**: Implement GPS tracking, real-time location updates, active visit tracking

#### 3. **No Traffic/Time-Based Routing**

- **Problem**: Distance is the only metric; ignores rush hour, road closures, seasonal issues
- **Impact**: 9 AM vs 5 PM same distance yields vastly different actual times
- **Users Experience**: Predictions are meaningless during peak hours
- **Solution**: Use real-time traffic APIs; factor in time-of-day considerations

#### 4. **Unavailable Clinicians Still Recommended**

- **Problem**: No availability checking (vacations, off-shifts, on other visits)
- **Impact**: System recommends clinician who can't actually take the visit
- **Users Experience**: Assignment failures; need for manual reassignment
- **Solution**: Integrate with scheduling system; check real-time availability

#### 5. **Static Lab Selection**

- **Problem**: Always uses Edina Lab regardless of patient location (could be in Boulder, CO)
- **Impact**: Lab in completely opposite direction recommended
- **Users Experience**: 300+ mile routes when local lab is available
- **Solution**: Implement nearest-lab calculation; support patient lab preferences

#### 6. **No Data Validation**

- **Problem**: Any text input as address; no verification it's real
- **Impact**: User enters "123 Fake St" → system still calculates distance
- **Users Experience**: Meaningless results; wasted time debugging bad data
- **Solution**: Implement address validation; use geocoding API for verification

#### 7. **Scalability Issues**

- **Problem**: Hardcoded clinician/lab lists; algorithm is O(n)
- **Impact**: Works with 7 clinicians; breaks with 500+ in franchise expansion
- **Users Experience**: Slow interface; timeouts during peak demand
- **Solution**: Database backend; indexed queries; caching; spatial indexing (geohashing)

#### 8. **No Accessibility Features**

- **Problem**: Form lacks proper ARIA labels, focus management, keyboard navigation
- **Impact**: Inaccessible to 15% of population with disabilities
- **Users Experience**: Can't use system if visually impaired or keyboard-only
- **Solution**: Full WCAG 2.1 AA compliance; screen reader testing

### Recommended Enhancements

#### High Priority

1. **Real-time Location Services**: GPS-enabled mobile app or backend tracking
2. **Routing API Integration**: Google Maps/Mapbox for actual driving distances
3. **Availability System**: Check if clinician is free before recommending
4. **Address Validation**: Google Maps/Geocoding API integration
5. **Nearest Lab Logic**: Calculate closest lab based on patient location

#### Medium Priority

1. **Historical Analytics**: Track which assignments worked well
2. **Clinician Specializations**: Filter by medical specialty
3. **Patient Preferences**: Some patients prefer certain clinicians
4. **Multi-visit Scheduling**: Optimize full day routes, not single visits
5. **Driver License Validation**: Ensure clinician can legally drive to patient location

#### Low Priority

1. **Predictive Analytics**: ML model for optimal assignments
2. **Traffic Integration**: Real-time traffic conditions
3. **Backup Recommendations**: Show top 3 options, not just best
4. **Performance Metrics**: Track assignment success rate, actual vs. estimated times
5. **Mobile App**: Native app with offline support and GPS

## Beyond Drive Times: Other Optimization Factors

### Clinical Factors

1. **Clinician Specialization**: Different clinicians may have different medical expertise
   - Example: Some specialize in pediatrics, geriatrics, or chronic disease management
   - Impact: 15-20% improvement in patient outcomes with right specialist

2. **Patient Medical History**: Some clinicians may be better suited for complex cases
   - Example: Recent patient history with clinician X means continuity of care
   - Impact: Better diagnoses, reduced readmissions

3. **Language Preferences**: Patient-clinician language matching
   - Impact: Improved patient satisfaction, reduced miscommunication

### Operational Factors

1. **Clinician Workload**: Fair distribution of visits prevents burnout
   - Example: Don't assign all visits to one clinician even if geographically optimal
   - Impact: Staff retention, quality of care

2. **Vehicle Availability**: Some visits require specific equipment (lab supplies, devices)
   - Impact: Wrong clinician sent = delayed care

3. **Clinician Availability**: Upcoming time off, training, other commitments
   - Impact: Prevents wasted assignments

### Logistical Factors

1. **Visit Clustering**: Schedule visits in geographic clusters to minimize total fleet miles
   - Example: 3 visits in same neighborhood in sequence beats scattered assignments
   - Impact: 30-40% reduction in total drive time

2. **Time Windows**: Patient preference for morning/afternoon visits
   - Impact: Coordination efficiency, patient satisfaction

3. **Weather/Road Conditions**: Denver snowstorm makes Boulder Lab unreachable
   - Impact: Prevents impossible assignments

### Patient Experience Factors

1. **Preferred Clinician**: Patient requests specific clinician
   - Impact: +25% patient satisfaction when honored

2. **Previous Experiences**: Patient reviews/ratings of clinicians
   - Impact: Quality metrics, word-of-mouth referrals

3. **Special Needs**: Mobility-impaired patient needs clinician experienced with accessibility
   - Impact: Ensures quality care delivery

### Financial Factors

1. **Mileage Reimbursement**: Optimize to reduce reimbursement costs
   - Impact: Direct cost savings to company

2. **Clinician Hourly Rate**: Some clinicians cost more; balance with optimal route
   - Impact: Profit margin optimization

## API Integration Roadmap

```typescript
// Future: Real-time Clinician Location
const clinicianLocation = await getClinicianLocation(clinicianId);

// Future: Routing API
const drivingDistance = await getRoutingDistance(from, to, {
  mode: "driving",
  trafficModel: "best_guess", // Consider traffic
  departureTime: patientAppointmentTime,
});

// Future: Address Geocoding
const coordinates = await geocodeAddress(patientAddress);

// Future: Lab Availability
const availableLabs = await getAvailableLabs(patientLocation, appointmentTime);

// Future: Clinician Availability
const availableClinicians = await getAvailableClinicians(appointmentTime);
```
