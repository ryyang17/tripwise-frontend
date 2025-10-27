# Map & Route Testing Guide

## Test Scenarios

### 1. Basic Map Functionality
- [ ] Load Itinerary page
- [ ] Switch to "Map & Route" view
- [ ] Verify map loads with default location (Amsterdam)
- [ ] Test location search (type "Central Park, New York")
- [ ] Click on map to select location
- [ ] Verify popup shows coordinates

### 2. Activity-Based Routing
- [ ] Create 3+ activities with different locations
- [ ] Go to Map & Route view
- [ ] Verify activities appear as numbered markers
- [ ] Check that route line connects all activities
- [ ] Test reordering waypoints (up/down arrows)

### 3. Route Planner Interactions
- [ ] Click "Add Location" button
- [ ] Search for a new location
- [ ] Click on map to add waypoint
- [ ] Verify waypoint appears in route list
- [ ] Test removing waypoints (X button)
- [ ] Test route optimization by reordering

### 4. Error Handling
- [ ] Test with no internet (should show fallback)
- [ ] Test with invalid coordinates
- [ ] Test with activities without location data

## Test Data Setup

### Create Test Activities:
1. "Morning Coffee" - Times Square, NY (9:00 AM)
2. "Museum Visit" - Metropolitan Museum, NY (11:00 AM)  
3. "Lunch" - Central Park, NY (1:00 PM)
4. "Shopping" - Fifth Avenue, NY (3:00 PM)

### Expected Results:
- All 4 activities should appear as markers
- Route should connect them in chronological order
- Total distance and time should be calculated
- Map should center on activity cluster