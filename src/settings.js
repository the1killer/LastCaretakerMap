import {
    refreshDisplay,
    applyVisitOverlayVisibility,
    toggleBackgroundLayer,
    locations,
    hiddenLocations,
    lastListenerLocations,
    caves,
    getVisibleTypeFilters,
    setVisibleTypeFilters
} from './main.js';
import locationTypes from './data/types.json';

// Default marker colors per type
const defaultMarkerColors = {
    Hanger: '#ffffff',
    NavBeacon: '#ffffff',
    Rocket: '#ffffff',
    RefuelOutpost: '#aa232f',
    HeliosReserve: '#AB5024',
    Habitat: '#1C86E6',
    RockySpire: '#A67E3D',
    Maze: '#A67E3D',
    Ruin: '#000000',
    NDNS: '#555555',
    Cave: '#8A1CE6',
    SeedVault: '#1CE2E6',
    Lazarus: '#ffffff',
    OilRig: '#ffffff',
    SharkBay: '#E61CE6',
    StarChild: '#E61CE6',
    RollerFactory: '#E61CE6',
    GyroPlatform: '#ff9900',
    Silo: '#ff9900',
    "StatueSpire": '#CCCCCC',
    "Eden": '#ffffff',
    "Lab": '#4eaad4',
    "Whale": '#999999'
};

// Friendly display names for types
const typeDisplayNames = {
    Hanger: 'Hangars',
    NavBeacon: 'Nav Beacons',
    Rocket: 'Rocket',
    RefuelOutpost: 'Fuel',
    HeliosReserve: 'Solar',
    Habitat: 'Habitat',
    RockySpire: 'Rockyspire',
    Maze: 'Maze',
    Ruin: 'Ruin',
    NDNS: 'NDNS',
    Cave: 'Cave',
    SeedVault: 'Seed Vault',
    Lazarus: 'Lazarus',
    OilRig: 'Oil Rig',
    SharkBay: 'Shark Bay',
    StarChild: 'Star Child',
    RollerFactory: 'Roller Factory',
    GyroPlatform: 'Gyro Platform',
    Silo: 'Silo',
    StatueSpire: 'Statue Spire',
    Eden: 'Eden',
    Lab: 'Lab',
    Whale: 'Whale'
};

// Get the marker color for a given type, checking user overrides first
export function getMarkerColor(type) {
    const userColor = localStorage.getItem(`marker-color-${type}`);
    if (userColor) return userColor;
    return defaultMarkerColors[type] || '#ffffff';
}

// Settings popup functionality
const settingsPopup = document.getElementById('settings-popup');
const settingsButton = document.getElementById('settings-button');
const filterButton = document.getElementById('filter-button');
const closeSettingsButton = document.getElementById('close-settings');
const clearDataButton = document.getElementById('clear-data-button');
const showHiddenCheckbox = document.getElementById('show-hidden-locations');
const showLastListenerCheckbox = document.getElementById('show-last-listener');
const showCavesCheckbox = document.getElementById('show-caves');
const showPrimaryNumbersCheckbox = document.getElementById('show-primary-numbers');
const showVisitOverlaysCheckbox = document.getElementById('show-visit-overlays');
const useSolidBackgroundCheckbox = document.getElementById('use-solid-background');
const backgroundColorPicker = document.getElementById('background-color');
const showClothMapCheckbox = document.getElementById('show-cloth-map');

const typeFilterPopup = document.createElement('div');
typeFilterPopup.id = 'type-filter-popup';
typeFilterPopup.className = 'settings-popup type-filter-popup';
typeFilterPopup.setAttribute('role', 'dialog');
typeFilterPopup.setAttribute('aria-modal', 'true');
typeFilterPopup.setAttribute('aria-labelledby', 'type-filter-title');
typeFilterPopup.innerHTML = `
    <div class="settings-content">
        <div class="settings-header">
            <h3 id="type-filter-title">Filter by Type</h3>
            <button id="close-type-filter" class="close-button" aria-label="Close type filters">✕</button>
        </div>
        <div class="settings-body type-filter-body">
            <div class="type-filter-actions">
                <button id="hide-all-types" class="type-filter-action" type="button">Hide All</button>
                <button id="show-all-types" class="type-filter-action" type="button">Show All</button>
            </div>
            <div id="type-filter-panel" class="type-filter-panel"></div>
        </div>
    </div>
`;
document.body.appendChild(typeFilterPopup);
const typeFilterPanel = typeFilterPopup.querySelector('#type-filter-panel');
const closeTypeFilterButton = typeFilterPopup.querySelector('#close-type-filter');
const hideAllTypesButton = typeFilterPopup.querySelector('#hide-all-types');
const showAllTypesButton = typeFilterPopup.querySelector('#show-all-types');

function formatTypeName(type) {
    return type
        .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .replace(/_/g, ' ')
        .trim();
}

function getAvailableLocationTypes() {
    return [...new Set(
        [...locations, ...hiddenLocations, ...lastListenerLocations, ...caves]
            .map(location => location.type)
            .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b));
}

function updateTypeFilters(types) {
    setVisibleTypeFilters(types);
    renderTypeFilterPanel();
    refreshDisplay();
}

function renderTypeFilterPanel() {
    const activeTypes = getVisibleTypeFilters();
    const availableTypes = getAvailableLocationTypes();

    typeFilterPanel.innerHTML = availableTypes.map(type => `
        <label class="type-filter-option">
            <input type="checkbox" data-type="${type}" ${activeTypes.has(type) ? 'checked' : ''}>
            ${locationTypes[type] ? `<img src="./images/${locationTypes[type]}" alt="" class="type-filter-icon">` : ''}
            <span>${typeDisplayNames[type] || formatTypeName(type)}</span>
        </label>
    `).join('');

    typeFilterPanel.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', () => {
            const nextTypes = new Set(getVisibleTypeFilters());
            const type = checkbox.dataset.type;

            if (checkbox.checked) {
                nextTypes.add(type);
            } else {
                nextTypes.delete(type);
            }

            updateTypeFilters([...nextTypes]);
        });
    });
}

hideAllTypesButton.addEventListener('click', () => {
    updateTypeFilters([]);
});

showAllTypesButton.addEventListener('click', () => {
    updateTypeFilters(getAvailableLocationTypes());
});

if (filterButton) {
    filterButton.setAttribute('aria-haspopup', 'dialog');
    filterButton.setAttribute('aria-expanded', 'false');
    filterButton.addEventListener('click', (event) => {
        event.stopPropagation();
        const shouldOpen = !typeFilterPopup.classList.contains('active');
        settingsPopup.classList.remove('active');
        typeFilterPopup.classList.toggle('active', shouldOpen);
        filterButton.setAttribute('aria-expanded', String(shouldOpen));
        if (!shouldOpen) return;
        renderTypeFilterPanel();
    });

    closeTypeFilterButton.addEventListener('click', () => {
        typeFilterPopup.classList.remove('active');
        filterButton.setAttribute('aria-expanded', 'false');
    });

    typeFilterPopup.addEventListener('click', (event) => {
        if (event.target === typeFilterPopup) {
            typeFilterPopup.classList.remove('active');
            filterButton.setAttribute('aria-expanded', 'false');
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            typeFilterPopup.classList.remove('active');
            filterButton.setAttribute('aria-expanded', 'false');
        }
    });
}

// Open settings popup
settingsButton.addEventListener('click', () => {
    typeFilterPopup.classList.remove('active');
    filterButton?.setAttribute('aria-expanded', 'false');
    settingsPopup.classList.add('active');
    // Load current settings state
    loadSettingsState();
    gtag('event', 'settings_open');
});

// Close settings popup
closeSettingsButton.addEventListener('click', () => {
    settingsPopup.classList.remove('active');
    gtag('event', 'settings_close', { method: 'button' });
});

// Close popup when clicking outside
settingsPopup.addEventListener('click', (e) => {
    if (e.target === settingsPopup) {
        settingsPopup.classList.remove('active');
        gtag('event', 'settings_close', { method: 'outside_click' });
    }
});

// Close popup with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && settingsPopup.classList.contains('active')) {
        settingsPopup.classList.remove('active');
        gtag('event', 'settings_close', { method: 'escape_key' });
    }
});

// Clear local data
clearDataButton.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all local data? This will reset all visibility preferences.')) {
        gtag('event', 'settings_clear_data');
        // Clear all marker visibility states for all location types
        const allLocations = [...locations, ...hiddenLocations, ...lastListenerLocations, ...caves];
        allLocations.forEach(location => {
            localStorage.removeItem(`marker-visible-${location.id}`);
        });

        // Clear category visibility states
        localStorage.removeItem('category-visible-main-locations');
        localStorage.removeItem('category-visible-hidden-locations');
        localStorage.removeItem('category-visible-last-listener-locations');
        localStorage.removeItem('category-visible-caves-locations');

        // Clear settings
        localStorage.removeItem('show-hidden-locations');
        localStorage.removeItem('show-last-listener');
        localStorage.removeItem('show-caves');
        localStorage.removeItem('visible-marker-types');
        localStorage.removeItem('show-primary-numbers');
        localStorage.removeItem('show-visit-overlays');
        localStorage.removeItem('use-solid-background');
        localStorage.removeItem('background-color');
        localStorage.removeItem('show-cloth-map');

        // Clear all visit states
        allLocations.forEach(location => {
            localStorage.removeItem(`location-visit-${location.id}`);
        });

        // Clear marker color settings
        Object.keys(defaultMarkerColors).forEach(type => {
            localStorage.removeItem(`marker-color-${type}`);
        });

        // Reload the page to reset everything
        window.location.reload();
    }
});

// Load settings state from localStorage
function loadSettingsState() {
    const showHidden = localStorage.getItem('show-hidden-locations') !== 'false';
    const showLastListener = localStorage.getItem('show-last-listener') !== 'false';
    const showCaves = localStorage.getItem('show-caves') !== 'false';
    const showPrimaryNumbers = localStorage.getItem('show-primary-numbers') === 'true';
    const showVisitOverlays = localStorage.getItem('show-visit-overlays') !== 'false';
    const useSolidBackground = localStorage.getItem('use-solid-background') === 'true';
    const backgroundColor = localStorage.getItem('background-color') || '#17531b';
    const showClothMap = localStorage.getItem('show-cloth-map') === 'true';

    showHiddenCheckbox.checked = showHidden;
    showLastListenerCheckbox.checked = showLastListener;
    showCavesCheckbox.checked = showCaves;
    showPrimaryNumbersCheckbox.checked = showPrimaryNumbers;
    showVisitOverlaysCheckbox.checked = showVisitOverlays;
    useSolidBackgroundCheckbox.checked = useSolidBackground;
    backgroundColorPicker.value = backgroundColor;
    showClothMapCheckbox.checked = showClothMap;

    // Populate marker color pickers
    populateColorSettings();
}

// Save settings state to localStorage
function saveSettingsState() {
    localStorage.setItem('show-hidden-locations', showHiddenCheckbox.checked);
    localStorage.setItem('show-last-listener', showLastListenerCheckbox.checked);
    localStorage.setItem('show-caves', showCavesCheckbox.checked);
    localStorage.setItem('show-primary-numbers', showPrimaryNumbersCheckbox.checked);
    localStorage.setItem('show-visit-overlays', showVisitOverlaysCheckbox.checked);
    localStorage.setItem('use-solid-background', useSolidBackgroundCheckbox.checked);
    localStorage.setItem('background-color', backgroundColorPicker.value);
    localStorage.setItem('show-cloth-map', showClothMapCheckbox.checked);
}

// Handle show hidden locations toggle
showHiddenCheckbox.addEventListener('change', () => {
    saveSettingsState();
    refreshDisplay();
    gtag('event', 'settings_toggle', { setting: 'show_hidden_locations', value: showHiddenCheckbox.checked });
});

// Handle show last listener locations toggle
showLastListenerCheckbox.addEventListener('change', () => {
    saveSettingsState();
    refreshDisplay();
    gtag('event', 'settings_toggle', { setting: 'show_last_listener', value: showLastListenerCheckbox.checked });
});

// Handle show caves toggle
showCavesCheckbox.addEventListener('change', () => {
    saveSettingsState();
    refreshDisplay();
    gtag('event', 'settings_toggle', { setting: 'show_caves', value: showCavesCheckbox.checked });
});

// Handle display primary numbers toggle
showPrimaryNumbersCheckbox.addEventListener('change', () => {
    saveSettingsState();
    refreshDisplay();
    gtag('event', 'settings_toggle', { setting: 'show_primary_numbers', value: showPrimaryNumbersCheckbox.checked });
});

// Handle show visit overlays toggle (no full refresh needed, just apply CSS class)
showVisitOverlaysCheckbox.addEventListener('change', () => {
    saveSettingsState();
    applyVisitOverlayVisibility();
    gtag('event', 'settings_toggle', { setting: 'show_visit_overlays', value: showVisitOverlaysCheckbox.checked });
});

// Handle use solid background toggle
useSolidBackgroundCheckbox.addEventListener('change', () => {
    saveSettingsState();
    applyBackgroundStyle();
    gtag('event', 'settings_toggle', { setting: 'use_solid_background', value: useSolidBackgroundCheckbox.checked });
});

// Handle background color change
backgroundColorPicker.addEventListener('input', () => {
    saveSettingsState();
    applyBackgroundStyle();
    gtag('event', 'settings_change', { setting: 'background_color', value: backgroundColorPicker.value });
});

// Handle show cloth map toggle
showClothMapCheckbox.addEventListener('change', () => {
    saveSettingsState();
    gtag('event', 'settings_toggle', { setting: 'show_cloth_map', value: showClothMapCheckbox.checked });
});

// Apply background style based on settings
function applyBackgroundStyle() {
    const useSolid = localStorage.getItem('use-solid-background') === 'true';
    const bgColor = localStorage.getItem('background-color') || '#17531b';
    const mapElement = document.getElementById('map');

    if (useSolid) {
        mapElement.style.background = bgColor;
        toggleBackgroundLayer(false); // Hide the background image layer
    } else {
        mapElement.style.background = '#000000';
        toggleBackgroundLayer(true); // Show the background image layer
    }
}

// Populate marker color settings grid
function populateColorSettings() {
    const container = document.getElementById('marker-color-settings');
    if (!container) return;
    container.innerHTML = '';

    Object.keys(defaultMarkerColors).forEach(type => {
        const currentColor = getMarkerColor(type);
        const row = document.createElement('div');
        row.className = 'color-setting-row';
        row.innerHTML = `
            <label for="color-${type}">${typeDisplayNames[type] || type}</label>
            <input type="color" id="color-${type}" value="${currentColor}" data-type="${type}">
        `;
        container.appendChild(row);

        const input = row.querySelector(`#color-${type}`);
        input.addEventListener('input', (e) => {
            localStorage.setItem(`marker-color-${type}`, e.target.value);
            refreshDisplay();
        });
    });
}

// Reset colors to defaults
const resetColorsButton = document.getElementById('reset-colors-button');
if (resetColorsButton) {
    resetColorsButton.addEventListener('click', () => {
        Object.keys(defaultMarkerColors).forEach(type => {
            localStorage.removeItem(`marker-color-${type}`);
        });
        populateColorSettings();
        refreshDisplay();
        gtag('event', 'settings_reset_colors');
    });
}

// Set all colors to white
const allWhiteButton = document.getElementById('all-white-button');
if (allWhiteButton) {
    allWhiteButton.addEventListener('click', () => {
        Object.keys(defaultMarkerColors).forEach(type => {
            localStorage.setItem(`marker-color-${type}`, '#ffffff');
        });
        populateColorSettings();
        refreshDisplay();
        gtag('event', 'settings_all_white_colors');
    });
}

// Export data
const exportDataButton = document.getElementById('export-data-button');
if (exportDataButton) {
    exportDataButton.addEventListener('click', () => {
        try {
            const allLocations = [...locations, ...hiddenLocations, ...lastListenerLocations, ...caves];
            const dataToExport = {};

            // Export all location-specific data
            allLocations.forEach(location => {
                dataToExport[`marker-visible-${location.id}`] = localStorage.getItem(`marker-visible-${location.id}`);
                dataToExport[`location-visit-${location.id}`] = localStorage.getItem(`location-visit-${location.id}`);
                dataToExport[`location-notes-${location.id}`] = localStorage.getItem(`location-notes-${location.id}`);
            });

            // Export category visibility states
            dataToExport['category-visible-main-locations'] = localStorage.getItem('category-visible-main-locations');
            dataToExport['category-visible-hidden-locations'] = localStorage.getItem('category-visible-hidden-locations');
            dataToExport['category-visible-last-listener-locations'] = localStorage.getItem('category-visible-last-listener-locations');
            dataToExport['category-visible-caves-locations'] = localStorage.getItem('category-visible-caves-locations');

            // Export settings
            dataToExport['show-hidden-locations'] = localStorage.getItem('show-hidden-locations');
            dataToExport['show-last-listener'] = localStorage.getItem('show-last-listener');
            dataToExport['show-caves'] = localStorage.getItem('show-caves');
            dataToExport['show-primary-numbers'] = localStorage.getItem('show-primary-numbers');
            dataToExport['show-visit-overlays'] = localStorage.getItem('show-visit-overlays');
            dataToExport['use-solid-background'] = localStorage.getItem('use-solid-background');
            dataToExport['background-color'] = localStorage.getItem('background-color');
            dataToExport['show-cloth-map'] = localStorage.getItem('show-cloth-map');

            // Export marker colors
            Object.keys(defaultMarkerColors).forEach(type => {
                const color = localStorage.getItem(`marker-color-${type}`);
                if (color) {
                    dataToExport[`marker-color-${type}`] = color;
                }
            });

            // Export cloth map settings
            dataToExport['cloth-map-msz'] = localStorage.getItem('cloth-map-msz');
            dataToExport['cloth-map-xmod'] = localStorage.getItem('cloth-map-xmod');
            dataToExport['cloth-map-ymod'] = localStorage.getItem('cloth-map-ymod');
            dataToExport['cloth-map-rotation'] = localStorage.getItem('cloth-map-rotation');

            // Create and download JSON file
            const dataStr = JSON.stringify(dataToExport, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(dataBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `caretaker-map-data-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            if (typeof gtag !== 'undefined') {
                gtag('event', 'data_export');
            }
        } catch (err) {
            console.error('Export error:', err);
            alert('Error exporting data. Check console for details.');
        }
    });
}

// Import data
const importDataButton = document.getElementById('import-data-button');
const importFileInput = document.getElementById('import-file-input');
if (importDataButton && importFileInput) {
    importDataButton.addEventListener('click', () => {
        importFileInput.click();
    });

    importFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const importedData = JSON.parse(event.target.result);

                if (confirm('Import data? This will overwrite your current preferences.')) {
                    // Clear existing data first
                    const allLocations = [...locations, ...hiddenLocations, ...lastListenerLocations, ...caves];
                    allLocations.forEach(location => {
                        localStorage.removeItem(`marker-visible-${location.id}`);
                        localStorage.removeItem(`location-visit-${location.id}`);
                        localStorage.removeItem(`location-notes-${location.id}`);
                    });

                    Object.keys(defaultMarkerColors).forEach(type => {
                        localStorage.removeItem(`marker-color-${type}`);
                    });

                    // Import all data
                    Object.keys(importedData).forEach(key => {
                        if (importedData[key] !== null) {
                            localStorage.setItem(key, importedData[key]);
                        }
                    });

                    if (typeof gtag !== 'undefined') {
                        gtag('event', 'data_import');
                    }
                    window.location.reload();
                }
            } catch (err) {
                console.error('Import error:', err);
                alert('Error importing data. Please check the file format.');
            }
        };
        reader.readAsText(file);

        // Reset the input so the same file can be imported again
        importFileInput.value = '';
    });
}

// Apply background style on page load (delayed to ensure proper initialization)
requestAnimationFrame(() => applyBackgroundStyle());
