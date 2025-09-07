// Initialize the map centered on Sikkim
const map = L.map('map').setView([27.5330, 88.5122], 9);

// Add OpenStreetMap tile layer
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 18
}).addTo(map);

// Define Sikkim's districts and major cities/towns with their coordinates
const locations = [
    { name: "Gangtok", type: "city", lat: 27.3389, lng: 88.6065, district: "East Sikkim" },
    { name: "Namchi", type: "city", lat: 27.1672, lng: 88.3636, district: "South Sikkim" },
    { name: "Gyalshing", type: "city", lat: 27.2833, lng: 88.2667, district: "West Sikkim" },
    { name: "Mangan", type: "city", lat: 27.5039, lng: 88.5319, district: "North Sikkim" },
    { name: "Singtam", type: "town", lat: 27.2333, lng: 88.5000, district: "East Sikkim" },
    { name: "Rangpo", type: "town", lat: 27.1769, lng: 88.5336, district: "East Sikkim" },
    { name: "Jorethang", type: "town", lat: 27.1072, lng: 88.3233, district: "South Sikkim" },
    { name: "Ravangla", type: "town", lat: 27.3000, lng: 88.3667, district: "South Sikkim" },
    { name: "Pelling", type: "town", lat: 27.3000, lng: 88.2333, district: "West Sikkim" },
    { name: "Soreng", type: "town", lat: 27.1500, lng: 88.1667, district: "West Sikkim" },
    { name: "Chungthang", type: "town", lat: 27.6000, lng: 88.6500, district: "North Sikkim" },
    { name: "Lachung", type: "town", lat: 27.6900, lng: 88.7500, district: "North Sikkim" },
    { name: "Lachen", type: "town", lat: 27.7300, lng: 88.5600, district: "North Sikkim" },
    { name: "Dikchu", type: "town", lat: 27.3900, lng: 88.5500, district: "North Sikkim" },
    { name: "Rhenock", type: "town", lat: 27.2167, lng: 88.6000, district: "East Sikkim" },
    { name: "Pakyong", type: "town", lat: 27.2306, lng: 88.5828, district: "East Sikkim" },
    { name: "Yuksom", type: "town", lat: 27.3667, lng: 88.2167, district: "West Sikkim" },
    { name: "Dentam", type: "town", lat: 27.2833, lng: 88.1667, district: "West Sikkim" },
    { name: "Naya Bazar", type: "town", lat: 27.1333, lng: 88.2333, district: "West Sikkim" },
    { name: "Majitar", type: "town", lat: 27.1667, lng: 88.5333, district: "East Sikkim" }
];

// Define Sikkim's district boundaries (simplified polygons)
const districts = [
    {
        name: "East Sikkim",
        color: "#FF5733",
        coordinates: [
            [27.4000, 88.4000],
            [27.4000, 88.7000],
            [27.1500, 88.7000],
            [27.1500, 88.4000]
        ]
    },
    {
        name: "West Sikkim",
        color: "#33FF57",
        coordinates: [
            [27.4000, 88.0000],
            [27.4000, 88.3000],
            [27.1500, 88.3000],
            [27.1500, 88.0000]
        ]
    },
    {
        name: "North Sikkim",
        color: "#3357FF",
        coordinates: [
            [27.8000, 88.2000],
            [27.8000, 88.8000],
            [27.4500, 88.8000],
            [27.4500, 88.2000]
        ]
    },
    {
        name: "South Sikkim",
        color: "#F3FF33",
        coordinates: [
            [27.1500, 88.2000],
            [27.1500, 88.5000],
            [26.9000, 88.5000],
            [26.9000, 88.2000]
        ]
    }
];

// Draw district boundaries
districts.forEach(district => {
    const polygon = L.polygon(district.coordinates, {
        color: district.color,
        fillOpacity: 0.3,
        weight: 2
    }).addTo(map);
    
    polygon.bindTooltip(district.name, {
        permanent: true,
        direction: 'center',
        className: 'district-label'
    });
    
    polygon.on('dblclick', function(e) {
        getWeatherData(district.name, e.latlng.lat, e.latlng.lng, 'district');
    });
});

// Create custom icon for cities and towns
function createCustomMarker(location) {
    const markerSize = location.type === 'city' ? 40 : 30;
    
    const customIcon = L.divIcon({
        className: 'city-marker',
        html: `<div style="width:${markerSize}px; height:${markerSize}px;">${location.name}</div>`,
        iconSize: [markerSize, markerSize]
    });
    
    return customIcon;
}

// Store markers in a global object to update them later
const locationMarkers = {};

// Add markers for cities and towns
locations.forEach(location => {
    const marker = L.marker([location.lat, location.lng], {
        icon: createCustomMarker(location)
    }).addTo(map);
    
    marker.on('dblclick', function() {
        getWeatherData(location.name, location.lat, location.lng, 'location');
    });
    
    // Store marker reference
    locationMarkers[location.name] = {
        marker: marker,
        dangerMarker: null,
        lat: location.lat,
        lng: location.lng
    };
});

// Create danger sign icon
function createDangerIcon() {
    return L.divIcon({
        className: 'danger-icon',
        html: '<div class="danger-sign"></div>',
        iconSize: [24, 24]
    });
}

// Function to update danger markers based on rainfall data
function updateDangerMarkers(locationName, data) {
    // If this is a specific location (not a district)
    if (locationMarkers[locationName]) {
        const location = locationMarkers[locationName];
        
        // Remove existing danger marker if it exists
        if (location.dangerMarker) {
            map.removeLayer(location.dangerMarker);
            location.dangerMarker = null;
        }
        
        // Add danger marker if heavy rainfall
        if (data.isHeavyRainfall) {
            location.dangerMarker = L.marker([location.lat, location.lng], {
                icon: createDangerIcon()
            }).addTo(map);
            
            // Show specific rainfall amount for Rangpo
            const tooltipText = locationName === 'Rangpo' ? 
                `Heavy Rainfall Warning (${data.precipitation}mm)` : 
                'Heavy Rainfall Warning (>50mm)';
                
            location.dangerMarker.bindTooltip(tooltipText, {
                permanent: false,
                direction: 'top'
            });
        }
    }
}

// Function to get weather data from OpenWeatherMap API
function getWeatherData(locationName, lat, lng, locationType) {
    // You need to replace this with your actual OpenWeatherMap API key
    const apiKey = 'YOUR_OPENWEATHERMAP_API_KEY';
    
    // Check if API key has been set
    if (apiKey === 'YOUR_OPENWEATHERMAP_API_KEY') {
        // If no API key is provided, use mock data
        console.warn('No API key provided. Using mock weather data.');
        const mockWeatherData = generateMockWeatherData(locationName);
        displayWeatherData(locationName, mockWeatherData, locationType);
        return;
    }
    
    // URLs for current weather and forecast
    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${apiKey}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lng}&appid=${apiKey}&units=metric`;
    
    // Show loading indicator
    document.getElementById('weather-modal').style.display = 'block';
    document.getElementById('location-name').textContent = `Loading weather for ${locationName}...`;
    document.getElementById('weather-details').innerHTML = '<div class="loading">Loading real-time weather data...</div>';
    
    // Fetch current weather data
    fetch(currentWeatherUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(currentData => {
            // Fetch forecast data
            return fetch(forecastUrl).then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                return response.json();
            }).then(forecastData => {
                // Process and display the data
                const processedData = processWeatherData(currentData, forecastData);
                displayWeatherData(locationName, processedData, locationType);
            });
        })
        .catch(error => {
            console.error('Error fetching weather data:', error);
            document.getElementById('weather-details').innerHTML = 
                `<div class="error">Failed to fetch weather data: ${error.message}. Using mock data instead.</div>`;
            
            // Fallback to mock data
            setTimeout(() => {
                const mockWeatherData = generateMockWeatherData(locationName);
                displayWeatherData(locationName, mockWeatherData, locationType);
            }, 1500);
        });
}

// Function to process API response into our data format
function processWeatherData(currentData, forecastData) {
    // Process current weather
    const current = {
        temperature: Math.round(currentData.main.temp),
        condition: currentData.weather[0].main,
        humidity: currentData.main.humidity,
        windSpeed: Math.round(currentData.wind.speed * 3.6), // Convert m/s to km/h
        precipitation: currentData.rain ? (currentData.rain['1h'] * 24 || 0) : 0, // Convert hourly to daily estimate
        isHeavyRainfall: false
    };
    
    // Check if precipitation exceeds 60mm in 24 hours (updated threshold)
    if (current.precipitation >= 60) {
        current.isHeavyRainfall = true;
        // Send SOS alert for heavy rainfall
        sendSOSAlert(currentData.name, current.precipitation);
    }
    
    // Process forecast (get data for next 3 days at noon)
    const forecast = [];
    const processedDays = new Set();
    
    // Group forecast by day and get noon data
    forecastData.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString('en-US', { weekday: 'short' });
        const hour = date.getHours();
        
        // Only process each day once, preferring times around noon
        if (!processedDays.has(day) && hour >= 11 && hour <= 13) {
            processedDays.add(day);
            forecast.push({
                day: day,
                temperature: Math.round(item.main.temp),
                condition: item.weather[0].main
            });
        }
    });
    
    // Limit to 3 days
    const limitedForecast = forecast.slice(0, 3);
    
    // If we couldn't get enough forecast days, add mock data
    while (limitedForecast.length < 3) {
        const lastDay = new Date();
        lastDay.setDate(lastDay.getDate() + limitedForecast.length + 1);
        limitedForecast.push({
            day: lastDay.toLocaleDateString('en-US', { weekday: 'short' }),
            temperature: current.temperature + Math.floor(Math.random() * 6) - 3,
            condition: current.condition
        });
    }
    
    return {
        temperature: current.temperature,
        condition: current.condition,
        humidity: current.humidity,
        windSpeed: current.windSpeed,
        precipitation: current.precipitation,
        forecast: limitedForecast
    };
}

// Function to generate mock weather data for demonstration
function generateMockWeatherData(locationName) {
    // Generate random weather data based on Sikkim's typical climate
    const isRainy = Math.random() > 0.5;
    const temperature = Math.floor(Math.random() * 15) + 10; // 10-25°C
    const humidity = Math.floor(Math.random() * 30) + 60; // 60-90%
    const windSpeed = Math.floor(Math.random() * 10) + 2; // 2-12 km/h
    
    // Set Rangpo to always have heavy rainfall over 60mm
    if (locationName === "Rangpo") {
        const precipitation = 60 + Math.floor(Math.random() * 20); // 60-80mm for Rangpo
        // Send SOS alert for Rangpo's heavy rainfall
        sendSOSAlert(locationName, precipitation);
        return {
            temperature,
            condition: "Heavy Rain",
            humidity,
            windSpeed,
            precipitation,
            isHeavyRainfall: true,
            forecast: generateForecast(temperature, "Heavy Rain")
        };
    }
    
    // For other locations, randomly generate heavy rainfall
    const isHeavyRainfall = Math.random() < 0.3; // 30% chance of heavy rainfall
    const precipitation = isRainy ? 
        (isHeavyRainfall ? Math.floor(Math.random() * 30) + 50 : Math.floor(Math.random() * 20) + 1) : 0; // 50-80mm if heavy rain, 1-20mm if normal rain
    
    // Send SOS alert if precipitation is over 60mm
    if (precipitation >= 60) {
        sendSOSAlert(locationName, precipitation);
    }
    
    const conditions = [
        'Clear Sky', 'Partly Cloudy', 'Cloudy', 'Light Rain', 
        'Moderate Rain', 'Heavy Rain', 'Thunderstorm', 'Mist'
    ];
    const condition = isRainy ? 
        conditions[Math.floor(Math.random() * 4) + 3] : // Rainy conditions
        conditions[Math.floor(Math.random() * 3)]; // Non-rainy conditions
    
    // Generate forecast for next 3 days
    const forecast = [];
    for (let i = 0; i < 3; i++) {
        const forecastIsRainy = Math.random() > 0.5;
        const forecastTemp = temperature + Math.floor(Math.random() * 6) - 3; // ±3°C variation
        const forecastCondition = forecastIsRainy ? 
            conditions[Math.floor(Math.random() * 4) + 3] : 
            conditions[Math.floor(Math.random() * 3)];
        
        forecast.push({
            day: new Date(Date.now() + (i+1) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
            temperature: forecastTemp,
            condition: forecastCondition
        });
    }
    
    return {
        temperature,
        condition,
        humidity,
        windSpeed,
        precipitation,
        forecast,
        isHeavyRainfall: precipitation >= 50
    };
}

// Helper function to generate forecast
function generateForecast(baseTemperature, baseCondition) {
    const forecast = [];
    for (let i = 0; i < 3; i++) {
        const forecastTemp = baseTemperature + Math.floor(Math.random() * 6) - 3; // ±3°C variation
        
        forecast.push({
            day: new Date(Date.now() + (i+1) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
            temperature: forecastTemp,
            condition: baseCondition
        });
    }
    return forecast;
}

// Function to display weather data in the modal
function displayWeatherData(locationName, data, locationType) {
    // Update danger markers based on rainfall data
    updateDangerMarkers(locationName, data);
    document.getElementById('location-name').textContent = locationName + 
        (locationType === 'district' ? ' District' : '');
    
    document.getElementById('temperature').textContent = `Temperature: ${data.temperature}°C`;
    document.getElementById('weather-condition').textContent = `Condition: ${data.condition}`;
    document.getElementById('humidity').textContent = `Humidity: ${data.humidity}%`;
    document.getElementById('wind-speed').textContent = `Wind: ${data.windSpeed} km/h`;
    
    // Display precipitation with warning if heavy rainfall
    const precipitationElement = document.getElementById('precipitation');
    precipitationElement.textContent = `Precipitation: ${data.precipitation} mm`;
    
    if (data.isHeavyRainfall) {
        // Add heavy rainfall warning
        precipitationElement.innerHTML += ' <span class="heavy-rainfall-warning">⚠️ HEAVY RAINFALL WARNING</span>';
        
        // Add SOS alert button if rainfall is over 60mm
        if (data.precipitation >= 60) {
            precipitationElement.innerHTML += 
                ` <button class="sos-button" onclick="sendSOSAlert('${locationName}', ${data.precipitation})">
                    Send SOS Alert
                </button>`;
        }
    }
    
    // Set weather icon based on condition
    const weatherIconElement = document.querySelector('.weather-icon');
    weatherIconElement.style.backgroundImage = `url('${getWeatherIconUrl(data.condition)}')`;
    
    // Display forecast
    const forecastContainer = document.getElementById('forecast');
    forecastContainer.innerHTML = '';
    
    data.forecast.forEach(day => {
        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';
        forecastItem.innerHTML = `
            <div class="forecast-day">${day.day}</div>
            <div class="forecast-icon" style="background-image: url('${getWeatherIconUrl(day.condition)}')"></div>
            <div class="forecast-temp">${day.temperature}°C</div>
            <div class="forecast-condition">${day.condition}</div>
        `;
        forecastContainer.appendChild(forecastItem);
    });
    
    // Show the modal
    document.getElementById('weather-modal').style.display = 'block';
}

// Function to get weather icon URL based on condition
function getWeatherIconUrl(condition) {
    // In a real application, you would use actual weather icons
    // For this demo, we'll use placeholder URLs based on condition
    const conditionLower = condition.toLowerCase();
    
    if (conditionLower.includes('clear')) {
        return 'https://cdn-icons-png.flaticon.com/512/6974/6974833.png';
    } else if (conditionLower.includes('partly cloudy')) {
        return 'https://cdn-icons-png.flaticon.com/512/1146/1146869.png';
    } else if (conditionLower.includes('cloudy')) {
        return 'https://cdn-icons-png.flaticon.com/512/414/414927.png';
    } else if (conditionLower.includes('light rain')) {
        return 'https://cdn-icons-png.flaticon.com/512/3351/3351979.png';
    } else if (conditionLower.includes('moderate rain') || conditionLower.includes('rain')) {
        return 'https://cdn-icons-png.flaticon.com/512/3767/3767081.png';
    } else if (conditionLower.includes('heavy rain')) {
        return 'https://cdn-icons-png.flaticon.com/512/2675/2675876.png';
    } else if (conditionLower.includes('thunderstorm')) {
        return 'https://cdn-icons-png.flaticon.com/512/1959/1959338.png';
    } else if (conditionLower.includes('mist') || conditionLower.includes('fog')) {
        return 'https://cdn-icons-png.flaticon.com/512/4005/4005901.png';
    } else {
        return 'https://cdn-icons-png.flaticon.com/512/1146/1146869.png'; // Default icon
    }
}

// Close the modal when clicking the close button
document.querySelector('.close-button').addEventListener('click', function() {
    document.getElementById('weather-modal').style.display = 'none';
});

// Close the modal when clicking outside of it
window.addEventListener('click', function(event) {
    const modal = document.getElementById('weather-modal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});

// Global variables for SOS alerts
let alertsCount = 0;
let sentAlerts = [];

// Function to send SOS alert to government website
function sendSOSAlert(locationName, rainfall) {
    // In a real application, this would be an actual API call to the government website
    // For this demo, we'll simulate the API call and response
    
    // Check if we've already sent an alert for this location recently
    const existingAlert = sentAlerts.find(alert => alert.location === locationName);
    if (existingAlert) {
        // Only send a new alert if it's been more than 3 hours since the last one
        const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000);
        if (new Date(existingAlert.timestamp) > threeHoursAgo) {
            console.log(`Alert for ${locationName} already sent recently. Skipping.`);
            return;
        }
    }
    
    console.log(`Sending SOS alert to government website for ${locationName} with ${rainfall}mm rainfall`);
    
    // Simulate API call with a timeout
    setTimeout(() => {
        // Create alert object
        const alertId = Date.now().toString();
        const timestamp = new Date().toISOString();
        const alert = {
            id: alertId,
            location: locationName,
            rainfall: rainfall,
            timestamp: timestamp,
            status: 'sent'
        };
        
        // Add to sent alerts
        sentAlerts.push(alert);
        alertsCount++;
        
        // Update UI
        updateAlertUI();
        
        // Show notification
        showNotification(`SOS Alert sent for ${locationName} (${rainfall}mm rainfall)`);
    }, 500);
}

// Function to update the alert UI
function updateAlertUI() {
    // Update alert count badge
    const alertCountElement = document.getElementById('alert-count');
    alertCountElement.textContent = alertsCount;
    
    // Show alert banner if there are alerts
    const alertBanner = document.getElementById('alert-banner');
    if (alertsCount > 0) {
        alertBanner.classList.remove('hidden');
    }
    
    // Update alerts list
    const alertsList = document.getElementById('alerts-list');
    alertsList.innerHTML = '';
    
    if (sentAlerts.length === 0) {
        alertsList.innerHTML = '<div class="alert-item">No alerts sent yet</div>';
        return;
    }
    
    // Sort alerts by timestamp (newest first)
    const sortedAlerts = [...sentAlerts].sort((a, b) => 
        new Date(b.timestamp) - new Date(a.timestamp)
    );
    
    // Add each alert to the list
    sortedAlerts.forEach(alert => {
        const alertItem = document.createElement('div');
        alertItem.className = 'alert-item';
        
        const date = new Date(alert.timestamp);
        const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const formattedDate = date.toLocaleDateString();
        
        alertItem.innerHTML = `
            <div class="alert-location">${alert.location}</div>
            <div class="alert-rainfall">Rainfall: ${alert.rainfall}mm (Heavy)</div>
            <div class="alert-time">${formattedDate} ${formattedTime}</div>
            <div class="alert-status">Status: ${alert.status}</div>
        `;
        
        alertsList.appendChild(alertItem);
    });
}

// Function to show a notification
function showNotification(message) {
    // In a real application, this could be a toast notification
    console.log('NOTIFICATION:', message);
}

// Initialize Rangpo with heavy rainfall warning on page load
window.addEventListener('load', function() {
    // Get Rangpo location data
    const rangpo = locations.find(loc => loc.name === "Rangpo");
    if (rangpo) {
        // Generate mock weather data for Rangpo (which will have heavy rainfall)
        const mockWeatherData = generateMockWeatherData("Rangpo");
        // Update danger markers for Rangpo
        updateDangerMarkers("Rangpo", mockWeatherData);
    }
    
    // Set up event listeners for alerts UI
    setupAlertEventListeners();
});

// Function to set up event listeners for alerts UI
function setupAlertEventListeners() {
    // Alert banner click - show alerts panel
    document.getElementById('alert-banner').addEventListener('click', function() {
        document.getElementById('alerts-panel').classList.remove('hidden');
    });
    
    // Close alerts panel
    document.querySelector('.close-alerts').addEventListener('click', function() {
        document.getElementById('alerts-panel').classList.add('hidden');
    });
}

// Add a legend to the map
const legend = L.control({position: 'bottomright'});

legend.onAdd = function(map) {
    const div = L.DomUtil.create('div', 'info legend');
    div.style.backgroundColor = 'white';
    div.style.padding = '10px';
    div.style.borderRadius = '5px';
    div.style.boxShadow = '0 1px 5px rgba(0,0,0,0.4)';
    
    div.innerHTML += '<h4>Districts</h4>';
    
    // Add district colors to legend
    districts.forEach(district => {
        div.innerHTML += 
            `<div style="margin-bottom: 5px;">
                <i style="background: ${district.color}; width: 15px; height: 15px; display: inline-block; margin-right: 5px;"></i>
                ${district.name}
            </div>`;
    });
    
    div.innerHTML += '<h4 style="margin-top: 10px;">Locations</h4>';
    div.innerHTML += 
        `<div style="margin-bottom: 5px;">
            <i class="city-marker" style="background: #1a73e8; width: 15px; height: 15px; display: inline-block; margin-right: 5px; border-radius: 50%;"></i>
            City/Town
        </div>`;
    
    div.innerHTML += '<h4 style="margin-top: 10px;">Warnings</h4>';
    div.innerHTML += 
        `<div style="margin-bottom: 5px;">
            <i class="danger-sign" style="width: 15px; height: 15px; display: inline-block; margin-right: 5px;"></i>
            Heavy Rainfall (>50mm/24h)
        </div>`;
    
    div.innerHTML += 
        `<div style="margin-bottom: 5px;">
            <span style="background: #ff9800; color: white; padding: 2px 5px; border-radius: 3px; font-size: 10px; margin-right: 5px;">SOS</span>
            Govt Alert (>60mm/24h)
        </div>`;
    
    return div;
};

legend.addTo(map);