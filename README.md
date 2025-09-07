# Sikkim Weather Map

An interactive web application that displays a map of Sikkim with detailed weather information for each location. Users can click on any area of the map to view current weather conditions and forecasts.

## Features

- Interactive map of Sikkim showing all districts, cities, and towns
- District boundaries with color coding
- Clickable markers for all major cities and towns
- Detailed weather information on click, including:
  - Current temperature
  - Weather conditions
  - Humidity
  - Wind speed
  - Precipitation
- 3-day weather forecast
- Responsive design for desktop and mobile devices

## How to Use

1. Open `index.html` in a web browser
2. The map will display with district boundaries and city/town markers
3. **Double-click** on any location or district to view detailed real-time weather information
4. A modal will appear showing current weather conditions and forecast
5. Click the X button or outside the modal to close it

## Technical Implementation

- Built with HTML, CSS, and JavaScript
- Uses Leaflet.js for interactive mapping
- Weather data is currently simulated for demonstration purposes
- To use real weather data, replace the mock data with an actual API call:
  1. Sign up for an API key from OpenWeatherMap (https://openweathermap.org/)
  2. Replace `YOUR_OPENWEATHERMAP_API_KEY` in script.js with your actual API key
  3. Uncomment the fetch API code and remove the mock data generation

## Project Structure

- `index.html` - Main HTML structure
- `styles.css` - CSS styling for the application
- `script.js` - JavaScript code for map functionality and weather data

## Future Enhancements

- Add more detailed district boundaries using GeoJSON
- Implement real-time weather data from a weather API
- Add historical weather data visualization
- Include more detailed information about each location
- Add search functionality to find specific locations