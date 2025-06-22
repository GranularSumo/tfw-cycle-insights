// Initialises event listeners for search input and clear button
function initSearch() {
    const input = document.getElementById('station-search');
    const clearBtn = document.getElementById('clear-btn');
    input.addEventListener('input', handleInput);
    clearBtn.addEventListener('click', clearAll);
}

// This is called when user types into the search field
async function handleInput(event) {
    const query = event.target.value.trim();
    if (!query) return hideSuggestions();

    const stations = await fetchStations(query);
    renderSuggestions(stations);
}


// Fetches matching stations from backend
async function fetchStations(query) {
    try {
        const response = await fetch(`/stations?search=${encodeURIComponent(query)}`, {
            headers: {'Accept': 'application/json'}
        });
        if (!response.ok) {
            console.error('Network response was not ok:', response.statusText);
            return [];
        }
        return await response.json();
    } catch (error) {
        console.error('Fetch error:', error);
        return [];
    }
}

// Shows suggestion list or 'no results'
function renderSuggestions(stations) {
    const list = document.getElementById('suggestions');
    list.innerHTML = '';

    if (!stations.length) {
        const item = document.createElement('li');
        item.textContent = 'No stations found';
        list.appendChild(item);
    } else {
        stations.forEach(station => {
            const item = document.createElement('li');
            item.textContent = station.name;
            item.onclick = () => selectStation(station);
            list.appendChild(item);
        });
    }

    showSuggestions();
}

// Displays the chosen station's info
function selectStation(station) {
    document.getElementById('info-name').textContent = station.name;
    document.getElementById('info-location').textContent = `Location: ${station.location}`;
    document.getElementById('info-capacity').textContent = `Capacity: ${station.capacity}`;
    hideSuggestions();
    showInfo();
}

// Clears the search and hide suggestions/info
function clearAll() {
    document.getElementById('station-search').value = '';
    hideSuggestions();
    hideInfo();
}

// The Helper functions
function showSuggestions() {
    document.getElementById('suggestions').classList.remove('hidden');
}

function hideSuggestions() {
    document.getElementById('suggestions').classList.add('hidden');
}

function showInfo() {
    document.getElementById('station-info').classList.remove('hidden');
}

function hideInfo() {
    document.getElementById('station-info').classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', initSearch);