// ---- DOM Elements ----
const btnTheme = document.getElementById('btnTheme');
const themeIcon = document.getElementById('themeIcon');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
const navbar = document.getElementById('navbar');

// Search Elements
const btnSearch = document.getElementById('btnSearch');
const searchModal = document.getElementById('searchModal');
const searchOverlay = document.getElementById('searchOverlay');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

// Home Page Elements
const heroTemp = document.getElementById('heroTemp');
const heroCity = document.getElementById('heroCity');
const heroDesc = document.getElementById('heroDesc');
const spotLocation = document.getElementById('spotLocation');
const spotTemp = document.getElementById('spotTemp');
const spotDesc = document.getElementById('spotDesc');
const spotFeels = document.getElementById('spotFeels');
const spotHumidity = document.getElementById('spotHumidity');
const spotWind = document.getElementById('spotWind');
const spotPressure = document.getElementById('spotPressure');
const forecastTimeline = document.getElementById('forecastTimeline');
const ctaForm = document.getElementById('ctaForm');
const btnSubscribe = document.getElementById('btnSubscribe');

// Cities Page Elements
const massiveCitiesGrid = document.getElementById('massiveCitiesGrid');

// ---- Mobile Menu Logic ----
if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('open');
    });
}

// Navbar scroll treatment
window.addEventListener('scroll', () => {
    if (navbar) {
        if (window.scrollY > 40) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
    }
});

// ---- Theme Control Configuration ----
let isDarkMode = false;
function toggleTheme() {
    isDarkMode = !isDarkMode;
    document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
    if (themeIcon) {
        if (isDarkMode) {
            themeIcon.innerHTML = `<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>`;
        } else {
            themeIcon.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;
        }
    }
}
if (btnTheme) btnTheme.addEventListener('click', toggleTheme);

// ---- Code Mapping Dictionary ----
const wmoDictionary = {
    0: { text: "Clear Sky", icon: "☀️" },
    1: { text: "Mainly Clear", icon: "🌤️" },
    2: { text: "Partly Cloudy", icon: "⛅" },
    3: { text: "Overcast", icon: "☁️" },
    45: { text: "Fog", icon: "🌫️" },
    48: { text: "Rime Fog", icon: "🌫️" },
    51: { text: "Light Drizzle", icon: "🌦️" },
    53: { text: "Drizzle", icon: "🌦️" },
    55: { text: "Dense Drizzle", icon: "🌧️" },
    61: { text: "Light Rain", icon: "🌧️" },
    63: { text: "Moderate Rain", icon: "🌧️" },
    65: { text: "Heavy Rain", icon: "🌧️" },
    71: { text: "Light Snow", icon: "❄️" },
    73: { text: "Moderate Snow", icon: "❄️" },
    75: { text: "Heavy Snow", icon: "❄️" },
    95: { text: "Thunderstorm", icon: "⛈️" }
};

function parseWMOCode(code) {
    if (code >= 95) return wmoDictionary[95];
    if (code >= 71) return wmoDictionary[71];
    if (code >= 61) return wmoDictionary[61];
    if (code >= 51) return wmoDictionary[51];
    if (code >= 45) return wmoDictionary[45];
    return wmoDictionary[code] || { text: "Variable", icon: "🌤️" };
}

// ==========================================
// API LOGIC FOR HOME PAGE
// ==========================================
async function fetchCoordinates(query) {
    if (!query) return [];
    try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
        const data = await res.json();
        return data.results || [];
    } catch (err) { return []; }
}

async function fetchMeteorologicalPayload(lat, lon, cityName, countryName) {
    // Safety check: Only run if the home page elements actually exist
    if (!heroTemp) return; 
    
    try {
        const queryUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
        const res = await fetch(queryUrl);
        if (!res.ok) throw new Error("Weather API failed");
        
        const data = await res.json();
        const current = data.current;
        const daily = data.daily;
        const currentCondition = parseWMOCode(current.weather_code);
        
        // Update Home Page UI
        heroTemp.textContent = `${Math.round(current.temperature_2m)}°`;
        heroCity.textContent = cityName;
        heroDesc.textContent = currentCondition.text;
        
        if (spotLocation) {
            spotLocation.textContent = `${cityName}, ${countryName}`;
            spotTemp.textContent = Math.round(current.temperature_2m);
            spotDesc.textContent = `Atmospheric records indicate a prevailing pattern of ${currentCondition.text.toLowerCase()} paired with wind movement of ${current.wind_speed_10m} km/h.`;
            
            spotFeels.textContent = `${Math.round(current.apparent_temperature)}°C`;
            spotHumidity.textContent = `${current.relative_humidity_2m}%`;
            spotWind.textContent = `${current.wind_speed_10m} km/h`;
            spotPressure.textContent = `${Math.round(current.surface_pressure)} hPa`;
        }
        
        // Update Forecast Grid
        if (forecastTimeline && daily && daily.time) {
            forecastTimeline.innerHTML = daily.time.map((timestamp, index) => {
                const dateObj = new Date(timestamp);
                const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
                const dayMonth = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                const conditionMetrics = parseWMOCode(daily.weather_code[index]);
                
                return `
                    <div class="forecast-card">
                        <div class="forecast-day">${weekday}</div>
                        <div class="forecast-date">${dayMonth}</div>
                        <div class="forecast-icon">${conditionMetrics.icon}</div>
                        <div class="forecast-temps">
                            <span class="forecast-high">${Math.round(daily.temperature_2m_max[index])}°</span>
                            <span class="forecast-low">${Math.round(daily.temperature_2m_min[index])}°</span>
                        </div>
                    </div>
                `;
            }).join('');
        }
        
        // Close search modal if open
        if (searchModal) {
            searchModal.classList.remove('open');
            if (searchInput) searchInput.value = '';
        }
        
    } catch (err) {
        console.error("Home API Error:", err);
        if (heroCity) heroCity.textContent = "Data Unavailable";
    }
}

// ==========================================
// SEARCH LOGIC
// ==========================================
if (btnSearch && searchModal && searchOverlay && searchInput) {
    btnSearch.addEventListener('click', () => {
        searchModal.classList.add('open');
        searchInput.focus();
    });
    
    searchOverlay.addEventListener('click', () => searchModal.classList.remove('open'));
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') searchModal.classList.remove('open');
    });

    let inputDebounceWindow;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(inputDebounceWindow);
        const textValue = e.target.value.trim();
        
        inputDebounceWindow = setTimeout(async () => {
            if (textValue.length < 2) {
                if (searchResults) searchResults.innerHTML = '';
                return;
            }
            
            if (searchResults) searchResults.innerHTML = '<div style="padding: 1rem; color: var(--clr-text-muted);">Querying data repositories...</div>';
            const geoArray = await fetchCoordinates(textValue);
            
            if (geoArray.length === 0) {
                if (searchResults) searchResults.innerHTML = '<div style="padding: 1rem; color: var(--clr-text-muted);">No locations found.</div>';
                return;
            }
            
            if (searchResults) {
                searchResults.innerHTML = geoArray.map(item => `
                    <div class="search-result-item" onclick="selectTrackedLocation(${item.latitude}, ${item.longitude}, '${item.name.replace(/'/g, "\\'")}', '${(item.country || '').replace(/'/g, "\\'")}')">
                        <div class="search-result-info">
                            <div class="search-result-city">${item.name}${item.admin1 ? `, ${item.admin1}` : ''}</div>
                            <div class="search-result-country">${item.country || 'International waters'}</div>
                        </div>
                    </div>
                `).join('');
            }
        }, 400);
    });
}

// Global scope so onclick works from inline HTML
window.selectTrackedLocation = (lat, lon, name, country) => {
    fetchMeteorologicalPayload(lat, lon, name, country);
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

// ==========================================
// API LOGIC FOR 50 CITIES PAGE ONLY
// ==========================================
const top50Cities = [
    { name: "Tashkent", country: "Uzbekistan", lat: 41.2646, lon: 69.2163 },
    { name: "London", country: "UK", lat: 51.5085, lon: -0.1257 },
    { name: "New York", country: "USA", lat: 40.7143, lon: -74.006 },
    { name: "Tokyo", country: "Japan", lat: 35.6895, lon: 139.6917 },
    { name: "Paris", country: "France", lat: 48.8534, lon: 2.3488 },
    { name: "Dubai", country: "UAE", lat: 25.2769, lon: 55.2962 },
    { name: "Singapore", country: "Singapore", lat: 1.2897, lon: 103.8501 },
    { name: "Sydney", country: "Australia", lat: -33.8678, lon: 151.2073 },
    { name: "Toronto", country: "Canada", lat: 43.7001, lon: -79.4163 },
    { name: "Berlin", country: "Germany", lat: 52.5244, lon: 13.4105 },
    { name: "Rome", country: "Italy", lat: 41.8947, lon: 12.4839 },
    { name: "Seoul", country: "South Korea", lat: 37.566, lon: 126.9784 },
    { name: "Moscow", country: "Russia", lat: 55.7522, lon: 37.6156 },
    { name: "Istanbul", country: "Turkey", lat: 41.0138, lon: 28.9497 },
    { name: "Mumbai", country: "India", lat: 19.0144, lon: 72.8479 },
    { name: "Bangkok", country: "Thailand", lat: 13.754, lon: 100.5014 },
    { name: "Cairo", country: "Egypt", lat: 30.0626, lon: 31.2497 },
    { name: "Cape Town", country: "South Africa", lat: -33.9258, lon: 18.4232 },
    { name: "Buenos Aires", country: "Argentina", lat: -34.6132, lon: -58.3772 },
    { name: "Rio de Janeiro", country: "Brazil", lat: -22.9064, lon: -43.1822 },
    { name: "Mexico City", country: "Mexico", lat: 19.4285, lon: -99.1277 },
    { name: "Los Angeles", country: "USA", lat: 34.0522, lon: -118.2437 },
    { name: "Chicago", country: "USA", lat: 41.85, lon: -87.65 },
    { name: "Miami", country: "USA", lat: 25.7743, lon: -80.1937 },
    { name: "Madrid", country: "Spain", lat: 40.4165, lon: -3.7026 },
    { name: "Barcelona", country: "Spain", lat: 41.3888, lon: 2.159 },
    { name: "Amsterdam", country: "Netherlands", lat: 52.374, lon: 4.8897 },
    { name: "Vienna", country: "Austria", lat: 48.2085, lon: 16.3721 },
    { name: "Prague", country: "Czechia", lat: 50.088, lon: 14.4208 },
    { name: "Stockholm", country: "Sweden", lat: 59.3326, lon: 18.0649 },
    { name: "Oslo", country: "Norway", lat: 59.9127, lon: 10.7461 },
    { name: "Copenhagen", country: "Denmark", lat: 55.6759, lon: 12.5655 },
    { name: "Athens", country: "Greece", lat: 37.9795, lon: 23.7162 },
    { name: "Dublin", country: "Ireland", lat: 53.3331, lon: -6.2489 },
    { name: "Lisbon", country: "Portugal", lat: 38.7167, lon: -9.1333 },
    { name: "Warsaw", country: "Poland", lat: 52.2298, lon: 21.0118 },
    { name: "Budapest", country: "Hungary", lat: 47.498, lon: 19.0399 },
    { name: "Jakarta", country: "Indonesia", lat: -6.2146, lon: 106.8451 },
    { name: "Manila", country: "Philippines", lat: 14.6042, lon: 120.9822 },
    { name: "Kuala Lumpur", country: "Malaysia", lat: 3.1412, lon: 101.6865 },
    { name: "Hanoi", country: "Vietnam", lat: 21.0245, lon: 105.8412 },
    { name: "Taipei", country: "Taiwan", lat: 25.0478, lon: 121.5319 },
    { name: "Beijing", country: "China", lat: 39.9075, lon: 116.3972 },
    { name: "Shanghai", country: "China", lat: 31.2222, lon: 121.4581 },
    { name: "Hong Kong", country: "Hong Kong", lat: 22.2783, lon: 114.1747 },
    { name: "Auckland", country: "New Zealand", lat: -36.8485, lon: 174.7633 },
    { name: "Lima", country: "Peru", lat: -12.0432, lon: -77.0282 },
    { name: "Bogota", country: "Colombia", lat: 4.6097, lon: -74.0817 },
    { name: "Santiago", country: "Chile", lat: -33.4569, lon: -70.6483 },
    { name: "Riyadh", country: "Saudi Arabia", lat: 24.6877, lon: 46.7219 }
];

async function load50CitiesBulk() {
    // Safety check: Only run this if the 50 cities grid actually exists on the current page
    if (!massiveCitiesGrid) return;
    
    try {
        const lats = top50Cities.map(c => c.lat).join(',');
        const lons = top50Cities.map(c => c.lon).join(',');
        
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,weather_code`);
        
        if (!res.ok) throw new Error("API request failed");
        
        const dataArray = await res.json();
        
        massiveCitiesGrid.innerHTML = top50Cities.map((city, index) => {
            const cityData = dataArray[index].current;
            const temp = Math.round(cityData.temperature_2m);
            const condition = parseWMOCode(cityData.weather_code);
            
            return `
                <div class="city-card-mini">
                    <div class="city-card-mini-info">
                        <span class="city-card-mini-name">${city.name}</span>
                        <span class="city-card-mini-country">${city.country}</span>
                    </div>
                    <div class="city-card-mini-temp">
                        <span>${temp}°</span>
                        <span class="city-card-mini-icon">${condition.icon}</span>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error("Cities API Error:", error);
        massiveCitiesGrid.innerHTML = `<div style="text-align: center; grid-column: 1 / -1; padding: 2rem; color: var(--clr-accent-1);">⚠️ Unable to retrieve network data. Please check your connection.</div>`;
    }
}

// ==========================================
// CTA FORM LOGIC
// ==========================================
if (ctaForm && btnSubscribe) {
    ctaForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const submitInput = document.getElementById('ctaEmail');
        
        btnSubscribe.style.opacity = '0.7';
        btnSubscribe.querySelector('span').textContent = 'Syncing...';
        
        setTimeout(() => {
            btnSubscribe.style.background = 'var(--clr-accent-emerald)';
            btnSubscribe.querySelector('span').textContent = 'Subscribed!';
            if (submitInput) submitInput.value = '';
            
            setTimeout(() => {
                btnSubscribe.style.background = '';
                btnSubscribe.querySelector('span').textContent = 'Subscribe';
                btnSubscribe.style.opacity = '1';
            }, 2500);
        }, 1200);
    });
}

// ==========================================
// INITIALIZE APP ON LOAD
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // 1. If the home page hero exists, fetch the initial home page data
    if (heroTemp) {
        fetchMeteorologicalPayload(41.2646, 69.2163, "Tashkent", "Uzbekistan");
    }
    
    // 2. If the massive grid exists (Cities page), load the 50 cities
    if (massiveCitiesGrid) {
        load50CitiesBulk();
    }
});