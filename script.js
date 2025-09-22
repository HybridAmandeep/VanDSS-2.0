// FRA Monitoring System - Main JavaScript File

let map;
let stateLayer;
let markersLayer;
let currentFilters = {
    dateFrom: '2023-01-01',
    dateTo: '2024-12-31',
    status: 'all',
    state: 'all'
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeMap();
    initializeCharts();
    initializeEventListeners();
    loadInitialData();
    initializeSearch();
});

// Initialize Leaflet map
function initializeMap() {
    // Create map centered on India
    map = L.map('map', {
        center: [20.5937, 78.9629],
        zoom: 5,
        minZoom: 4,
        maxZoom: 10,
        zoomControl: true,
        attributionControl: true
    });

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors | FRA Monitoring System',
        maxZoom: 18,
    }).addTo(map);

    // Initialize layers
    stateLayer = L.geoJSON(null, {
        style: getStateStyle,
        onEachFeature: onEachStateFeature
    }).addTo(map);

    markersLayer = L.layerGroup().addTo(map);

    // Load state boundaries
    loadStateBoundaries();
}

// State styling function
function getStateStyle(feature) {
    const stateId = feature.properties.id;
    const stateData = fraData.stateData[stateId];
    
    if (!stateData) {
        return {
            fillColor: '#f0f0f0',
            weight: 1,
            opacity: 1,
            color: '#666',
            fillOpacity: 0.5
        };
    }

    // Color based on forest cover percentage
    const forestCoverPercent = (stateData.forestCover / getStateTotalArea(stateId)) * 100;
    let fillColor = '#F0E68C'; // Low cover
    
    if (forestCoverPercent > 70) {
        fillColor = '#2D5016'; // High cover
    } else if (forestCoverPercent > 40) {
        fillColor = '#8FBC8F'; // Medium cover
    }

    return {
        fillColor: fillColor,
        weight: 2,
        opacity: 1,
        color: '#2D5016',
        dashArray: '0',
        fillOpacity: 0.7,
        className: 'state-boundary'
    };
}

// Get state total area (dummy data)
function getStateTotalArea(stateId) {
    const areas = {
        'madhya-pradesh': 308245,
        'tripura': 10486,
        'odisha': 155707,
        'telangana': 112077
    };
    return areas[stateId] || 100000;
}

// Handle state feature interactions
function onEachStateFeature(feature, layer) {
    const stateId = feature.properties.id;
    const stateData = fraData.stateData[stateId];

    if (!stateData) return;

    // Mouse events
    layer.on({
        mouseover: function(e) {
            highlightFeature(e);
            showStateTooltip(e, stateData);
        },
        mouseout: function(e) {
            resetHighlight(e);
            hideTooltip();
        },
        click: function(e) {
            zoomToState(e);
            showStateDetails(stateData, stateId);
        }
    });

    // Create popup content
    const popupContent = createStatePopup(stateData);
    layer.bindPopup(popupContent, {
        maxWidth: 400,
        className: 'state-popup'
    });
}

// Highlight state on hover
function highlightFeature(e) {
    const layer = e.target;
    layer.setStyle({
        weight: 4,
        color: '#DAA520',
        dashArray: '0',
        fillOpacity: 0.8
    });
    layer.bringToFront();
}

// Reset state highlight
function resetHighlight(e) {
    stateLayer.resetStyle(e.target);
}

// Zoom to clicked state
function zoomToState(e) {
    map.fitBounds(e.target.getBounds(), {
        padding: [20, 20],
        maxZoom: 7
    });
}

// Show state tooltip
function showStateTooltip(e, stateData) {
    const tooltip = document.createElement('div');
    tooltip.id = 'map-tooltip';
    tooltip.className = 'map-tooltip';
    tooltip.innerHTML = `
        <strong>${stateData.name}</strong><br>
        Total Claims: ${stateData.totalClaims.toLocaleString()}<br>
        Approved: ${stateData.approvedClaims.toLocaleString()}<br>
        Forest Cover: ${stateData.forestCover.toLocaleString()} km²
    `;
    
    document.body.appendChild(tooltip);
    
    map.on('mousemove', function(e) {
        tooltip.style.left = e.containerPoint.x + 15 + 'px';
        tooltip.style.top = e.containerPoint.y - 15 + 'px';
    });
}

// Hide tooltip
function hideTooltip() {
    const tooltip = document.getElementById('map-tooltip');
    if (tooltip) {
        tooltip.remove();
    }
}

// Create state popup content
function createStatePopup(stateData) {
    const approvalRate = ((stateData.approvedClaims / stateData.totalClaims) * 100).toFixed(1);
    const tribalPopPercent = ((stateData.tribalPopulation / 100000000) * 100).toFixed(2); // Assuming total pop ~100M
    
    return `
        <div class="popup-header">
            <h3>${stateData.name}</h3>
        </div>
        <div class="popup-content">
            <div class="popup-stats">
                <div class="popup-stat">
                    <div class="popup-stat-value">${stateData.totalClaims.toLocaleString()}</div>
                    <div class="popup-stat-label">Total Claims</div>
                </div>
                <div class="popup-stat">
                    <div class="popup-stat-value">${approvalRate}%</div>
                    <div class="popup-stat-label">Approval Rate</div>
                </div>
                <div class="popup-stat">
                    <div class="popup-stat-value">${stateData.forestCover.toLocaleString()}</div>
                    <div class="popup-stat-label">Forest Cover (km²)</div>
                </div>
                <div class="popup-stat">
                    <div class="popup-stat-value">${(stateData.tribalPopulation / 1000000).toFixed(1)}M</div>
                    <div class="popup-stat-label">Tribal Population</div>
                </div>
            </div>
            <div style="margin-top: 1rem;">
                <strong>Rights Granted:</strong><br>
                Individual: ${stateData.individualRights.toLocaleString()}<br>
                Community: ${stateData.communityRights.toLocaleString()}<br>
                <strong>Revenue Generated:</strong> ₹${(stateData.revenue / 100000).toFixed(1)} Lakhs<br>
                <strong>Conservation Projects:</strong> ${stateData.conservationProjects}<br>
                <strong>Active Disputes:</strong> ${stateData.disputes}
            </div>
        </div>
    `;
}

// Show detailed state information in modal
function showStateDetails(stateData, stateId) {
    const modal = document.getElementById('infoModal');
    const modalBody = document.getElementById('modalBody');
    
    modalBody.innerHTML = `
        <h2>${stateData.name} - Detailed Analysis</h2>
        <div class="detail-tabs">
            <div class="tab-buttons">
                <button class="tab-btn active" data-tab="overview">Overview</button>
                <button class="tab-btn" data-tab="districts">Districts</button>
                <button class="tab-btn" data-tab="projects">Projects</button>
            </div>
            <div class="tab-content">
                <div class="tab-panel active" id="overview">
                    ${createOverviewPanel(stateData)}
                </div>
                <div class="tab-panel" id="districts">
                    ${createDistrictsPanel(stateId)}
                </div>
                <div class="tab-panel" id="projects">
                    ${createProjectsPanel(stateId)}
                </div>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
    
    // Add tab functionality
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            switchTab(this.dataset.tab);
        });
    });
}

// Create overview panel
function createOverviewPanel(stateData) {
    return `
        <div class="overview-panel">
            <div class="overview-stats">
                <div class="overview-stat-card">
                    <h4>FRA Claims Summary</h4>
                    <div class="stat-grid">
                        <div>Total: ${stateData.totalClaims.toLocaleString()}</div>
                        <div class="text-success">Approved: ${stateData.approvedClaims.toLocaleString()}</div>
                        <div class="text-warning">Pending: ${stateData.pendingClaims.toLocaleString()}</div>
                        <div class="text-error">Rejected: ${stateData.rejectedClaims.toLocaleString()}</div>
                    </div>
                </div>
                <div class="overview-stat-card">
                    <h4>Forest & Population</h4>
                    <div class="stat-grid">
                        <div>Forest Cover: ${stateData.forestCover.toLocaleString()} km²</div>
                        <div>Tribal Population: ${(stateData.tribalPopulation / 1000000).toFixed(1)}M</div>
                        <div>Individual Rights: ${stateData.individualRights.toLocaleString()}</div>
                        <div>Community Rights: ${stateData.communityRights.toLocaleString()}</div>
                    </div>
                </div>
                <div class="overview-stat-card">
                    <h4>Economic Impact</h4>
                    <div class="stat-grid">
                        <div>Revenue: ₹${(stateData.revenue / 100000).toFixed(1)} Lakhs</div>
                        <div>Conservation Projects: ${stateData.conservationProjects}</div>
                        <div>Active Disputes: ${stateData.disputes}</div>
                        <div>Approval Rate: ${((stateData.approvedClaims / stateData.totalClaims) * 100).toFixed(1)}%</div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Create districts panel
function createDistrictsPanel(stateId) {
    const districts = fraData.districtData[stateId] || [];
    
    let districtHtml = '<div class="districts-panel"><h4>District-wise Analysis</h4>';
    
    districts.forEach(district => {
        const approvalRate = ((district.claims.approved / district.claims.total) * 100).toFixed(1);
        districtHtml += `
            <div class="district-card">
                <div class="district-header">
                    <h5>${district.name}</h5>
                    <span class="approval-rate">${approvalRate}% Approved</span>
                </div>
                <div class="district-stats">
                    <div class="district-stat">
                        <span class="stat-label">Total Claims:</span>
                        <span class="stat-value">${district.claims.total}</span>
                    </div>
                    <div class="district-stat">
                        <span class="stat-label">Forest Cover:</span>
                        <span class="stat-value">${district.forestCover}%</span>
                    </div>
                    <div class="district-stat">
                        <span class="stat-label">Tribal Population:</span>
                        <span class="stat-value">${district.tribalPop.toLocaleString()}</span>
                    </div>
                </div>
            </div>
        `;
    });
    
    districtHtml += '</div>';
    return districtHtml;
}

// Create projects panel
function createProjectsPanel(stateId) {
    const projects = fraData.conservationProjects.filter(p => p.state === stateId);
    
    let projectsHtml = '<div class="projects-panel"><h4>Conservation Projects</h4>';
    
    if (projects.length === 0) {
        projectsHtml += '<p>No conservation projects found for this state.</p>';
    } else {
        projects.forEach(project => {
            const statusClass = project.status === 'active' ? 'text-success' : 
                              project.status === 'completed' ? 'text-success' : 'text-warning';
            
            projectsHtml += `
                <div class="project-card">
                    <div class="project-header">
                        <h5>${project.name}</h5>
                        <span class="project-status ${statusClass}">${project.status.toUpperCase()}</span>
                    </div>
                    <div class="project-details">
                        <div class="project-detail">
                            <span class="detail-label">Budget:</span>
                            <span class="detail-value">₹${(project.budget / 100000).toFixed(1)} Lakhs</span>
                        </div>
                        <div class="project-detail">
                            <span class="detail-label">Area:</span>
                            <span class="detail-value">${project.area} km²</span>
                        </div>
                        <div class="project-detail">
                            <span class="detail-label">Duration:</span>
                            <span class="detail-value">${project.startDate} to ${project.expectedCompletion}</span>
                        </div>
                    </div>
                </div>
            `;
        });
    }
    
    projectsHtml += '</div>';
    return projectsHtml;
}

// Switch between tabs
function switchTab(tabId) {
    // Update buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
    
    // Update panels
    document.querySelectorAll('.tab-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    document.getElementById(tabId).classList.add('active');
}

// Load state boundaries
function loadStateBoundaries() {
    stateLayer.addData(indiaStates);
    
    // Add district markers for focus states
    addDistrictMarkers();
}

// Add district markers
function addDistrictMarkers() {
    Object.keys(fraData.districtData).forEach(stateId => {
        const districts = fraData.districtData[stateId];
        
        districts.forEach(district => {
            const marker = L.circleMarker(district.coordinates, {
                radius: Math.sqrt(district.claims.total) / 3,
                fillColor: getClaimStatusColor(district.claims),
                color: '#2D5016',
                weight: 2,
                opacity: 1,
                fillOpacity: 0.8
            });
            
            const popupContent = `
                <div class="popup-header">
                    <h4>${district.name} District</h4>
                </div>
                <div class="popup-stats">
                    <div class="popup-stat">
                        <div class="popup-stat-value">${district.claims.total}</div>
                        <div class="popup-stat-label">Total Claims</div>
                    </div>
                    <div class="popup-stat">
                        <div class="popup-stat-value">${district.claims.approved}</div>
                        <div class="popup-stat-label">Approved</div>
                    </div>
                    <div class="popup-stat">
                        <div class="popup-stat-value">${district.forestCover}%</div>
                        <div class="popup-stat-label">Forest Cover</div>
                    </div>
                    <div class="popup-stat">
                        <div class="popup-stat-value">${(district.tribalPop / 1000).toFixed(0)}K</div>
                        <div class="popup-stat-label">Tribal Pop</div>
                    </div>
                </div>
            `;
            
            marker.bindPopup(popupContent, {
                maxWidth: 300,
                className: 'district-popup'
            });
            
            markersLayer.addLayer(marker);
        });
    });
}

// Get color based on claim status distribution
function getClaimStatusColor(claims) {
    const approvalRate = claims.approved / claims.total;
    if (approvalRate > 0.7) return '#10b981'; // Green for high approval
    if (approvalRate > 0.5) return '#f59e0b'; // Yellow for medium
    return '#ef4444'; // Red for low approval
}

// Initialize charts
function initializeCharts() {
    createClaimsChart();
}

// Create claims distribution chart
function createClaimsChart() {
    const ctx = document.getElementById('claimsChart').getContext('2d');
    
    // Calculate totals across all states
    let totalApproved = 0, totalPending = 0, totalRejected = 0;
    
    Object.values(fraData.stateData).forEach(state => {
        totalApproved += state.approvedClaims;
        totalPending += state.pendingClaims;
        totalRejected += state.rejectedClaims;
    });
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Approved', 'Pending', 'Rejected'],
            datasets: [{
                data: [totalApproved, totalPending, totalRejected],
                backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        usePointStyle: true,
                        font: {
                            size: 11
                        }
                    }
                }
            }
        }
    });
}

// Initialize event listeners
function initializeEventListeners() {
    // Layer toggle controls
    document.getElementById('claimsLayer').addEventListener('change', toggleClaimsLayer);
    document.getElementById('forestCoverLayer').addEventListener('change', toggleForestCoverLayer);
    document.getElementById('tribalPopulationLayer').addEventListener('change', toggleTribalPopulationLayer);
    document.getElementById('conservationLayer').addEventListener('change', toggleConservationLayer);
    
    // Filter controls
    document.getElementById('dateFrom').addEventListener('change', updateFilters);
    document.getElementById('dateTo').addEventListener('change', updateFilters);
    document.getElementById('statusFilter').addEventListener('change', updateFilters);
    document.getElementById('stateFilter').addEventListener('change', updateFilters);
    
    // Modal close
    document.querySelector('.close').addEventListener('click', closeModal);
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('infoModal');
        if (event.target === modal) {
            closeModal();
        }
    });
    
    // Search functionality
    document.getElementById('searchInput').addEventListener('input', handleSearch);
}

// Toggle layers
function toggleClaimsLayer(e) {
    if (e.target.checked) {
        map.addLayer(markersLayer);
    } else {
        map.removeLayer(markersLayer);
    }
}

function toggleForestCoverLayer(e) {
    if (e.target.checked) {
        map.addLayer(stateLayer);
    } else {
        map.removeLayer(stateLayer);
    }
}

function toggleTribalPopulationLayer(e) {
    // Add tribal population visualization
    if (e.target.checked) {
        addTribalPopulationHeatmap();
    } else {
        removeTribalPopulationHeatmap();
    }
}

function toggleConservationLayer(e) {
    if (e.target.checked) {
        addConservationProjects();
    } else {
        removeConservationProjects();
    }
}

// Add tribal population heatmap
function addTribalPopulationHeatmap() {
    // Implementation for tribal population visualization
    console.log('Adding tribal population heatmap');
}

// Remove tribal population heatmap
function removeTribalPopulationHeatmap() {
    // Implementation to remove tribal population visualization
    console.log('Removing tribal population heatmap');
}

// Add conservation projects to map
function addConservationProjects() {
    fraData.conservationProjects.forEach(project => {
        const marker = L.marker(project.coordinates, {
            icon: L.divIcon({
                className: 'conservation-icon',
                html: '<i class="fas fa-tree" style="color: #2D5016; font-size: 16px;"></i>',
                iconSize: [25, 25],
                iconAnchor: [12, 12]
            })
        });
        
        const popupContent = `
            <div class="popup-header">
                <h4>${project.name}</h4>
            </div>
            <div class="project-popup-content">
                <p><strong>Status:</strong> ${project.status}</p>
                <p><strong>Budget:</strong> ₹${(project.budget / 100000).toFixed(1)} Lakhs</p>
                <p><strong>Area:</strong> ${project.area} km²</p>
                <p><strong>Duration:</strong> ${project.startDate} to ${project.expectedCompletion}</p>
            </div>
        `;
        
        marker.bindPopup(popupContent);
        markersLayer.addLayer(marker);
    });
}

// Remove conservation projects from map
function removeConservationProjects() {
    // Remove conservation project markers
    markersLayer.eachLayer(layer => {
        if (layer.options && layer.options.icon && 
            layer.options.icon.options && 
            layer.options.icon.options.className === 'conservation-icon') {
            markersLayer.removeLayer(layer);
        }
    });
}

// Update filters
function updateFilters() {
    currentFilters.dateFrom = document.getElementById('dateFrom').value;
    currentFilters.dateTo = document.getElementById('dateTo').value;
    currentFilters.status = document.getElementById('statusFilter').value;
    currentFilters.state = document.getElementById('stateFilter').value;
    
    // Apply filters to map data
    applyFilters();
    updateStatistics();
}

// Apply filters to map visualization
function applyFilters() {
    // Re-style states based on filters
    stateLayer.eachLayer(layer => {
        const stateId = layer.feature.properties.id;
        if (currentFilters.state === 'all' || currentFilters.state === stateId) {
            layer.setStyle({ opacity: 1, fillOpacity: 0.7 });
        } else {
            layer.setStyle({ opacity: 0.3, fillOpacity: 0.2 });
        }
    });
    
    // Update markers based on filters
    updateMarkers();
}

// Update markers based on current filters
function updateMarkers() {
    markersLayer.clearLayers();
    addDistrictMarkers();
    
    // Re-add conservation projects if enabled
    if (document.getElementById('conservationLayer').checked) {
        addConservationProjects();
    }
}

// Update statistics display
function updateStatistics() {
    let totalClaims = 0, approvedClaims = 0, pendingClaims = 0, rejectedClaims = 0;
    
    Object.entries(fraData.stateData).forEach(([stateId, stateData]) => {
        if (currentFilters.state === 'all' || currentFilters.state === stateId) {
            totalClaims += stateData.totalClaims;
            approvedClaims += stateData.approvedClaims;
            pendingClaims += stateData.pendingClaims;
            rejectedClaims += stateData.rejectedClaims;
        }
    });
    
    // Update stat cards
    document.getElementById('totalClaims').textContent = totalClaims.toLocaleString();
    document.getElementById('approvedClaims').textContent = approvedClaims.toLocaleString();
    document.getElementById('pendingClaims').textContent = pendingClaims.toLocaleString();
    document.getElementById('rejectedClaims').textContent = rejectedClaims.toLocaleString();
}

// Close modal
function closeModal() {
    document.getElementById('infoModal').style.display = 'none';
}

// Load initial data
function loadInitialData() {
    updateStatistics();
    
    // Add some sample notifications or updates
    console.log('FRA Monitoring System initialized successfully');
}

// Initialize search functionality
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    
    // Add autocomplete functionality
    searchInput.addEventListener('input', function(e) {
        const query = e.target.value.toLowerCase();
        if (query.length < 2) return;
        
        const suggestions = fraData.searchSuggestions.filter(suggestion => 
            suggestion.toLowerCase().includes(query)
        );
        
        showSearchSuggestions(suggestions);
    });
    
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch(e.target.value);
        }
    });
}

// Show search suggestions
function showSearchSuggestions(suggestions) {
    // Remove existing suggestions
    const existingSuggestions = document.querySelector('.search-suggestions');
    if (existingSuggestions) {
        existingSuggestions.remove();
    }
    
    if (suggestions.length === 0) return;
    
    // Create suggestions dropdown
    const suggestionsDiv = document.createElement('div');
    suggestionsDiv.className = 'search-suggestions';
    
    suggestions.slice(0, 5).forEach(suggestion => {
        const suggestionItem = document.createElement('div');
        suggestionItem.className = 'search-suggestion-item';
        suggestionItem.textContent = suggestion;
        
        suggestionItem.addEventListener('click', () => {
            document.getElementById('searchInput').value = suggestion;
            performSearch(suggestion);
            suggestionsDiv.remove();
        });
        
        suggestionsDiv.appendChild(suggestionItem);
    });
    
    // Position and show suggestions
    const searchContainer = document.querySelector('.search-container');
    searchContainer.appendChild(suggestionsDiv);
}

// Perform search
function performSearch(query) {
    console.log('Searching for:', query);
    
    // Remove suggestions
    const suggestions = document.querySelector('.search-suggestions');
    if (suggestions) {
        suggestions.remove();
    }
    
    // Implement search logic here
    // For demo, we'll just show a simple alert
    alert(`Search functionality for "${query}" would be implemented here`);
}

// Handle search input
function handleSearch(e) {
    const query = e.target.value;
    if (query.length >= 2) {
        // Implement search logic
        console.log('Searching for:', query);
    }
}

// Utility function to format numbers
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

// Add CSS for search suggestions
const additionalCSS = `
.search-suggestions {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: white;
    border: 1px solid #d1d5db;
    border-top: none;
    border-radius: 0 0 8px 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 1001;
    max-height: 200px;
    overflow-y: auto;
}

.search-suggestion-item {
    padding: 0.75rem 1rem;
    cursor: pointer;
    border-bottom: 1px solid #f3f4f6;
    transition: background-color 0.2s ease;
}

.search-suggestion-item:hover {
    background-color: #f9fafb;
}

.search-suggestion-item:last-child {
    border-bottom: none;
}

.map-tooltip {
    position: absolute;
    background: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 8px 12px;
    border-radius: 6px;
    font-size: 12px;
    pointer-events: none;
    z-index: 10000;
    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
}

.detail-tabs {
    margin-top: 1rem;
}

.tab-buttons {
    display: flex;
    border-bottom: 2px solid #e2e8f0;
    margin-bottom: 1rem;
}

.tab-btn {
    padding: 0.75rem 1.5rem;
    border: none;
    background: transparent;
    cursor: pointer;
    font-weight: 500;
    color: #64748b;
    border-bottom: 2px solid transparent;
    transition: all 0.3s ease;
}

.tab-btn.active {
    color: #2D5016;
    border-bottom-color: #2D5016;
}

.tab-btn:hover {
    color: #2D5016;
    background: #f8f9fa;
}

.tab-panel {
    display: none;
}

.tab-panel.active {
    display: block;
}

.overview-stats {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;
}

.overview-stat-card {
    background: #f8f9fa;
    padding: 1.5rem;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
}

.overview-stat-card h4 {
    margin-bottom: 1rem;
    color: #2D5016;
    font-size: 1rem;
}

.stat-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
    font-size: 0.9rem;
}

.district-card, .project-card {
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 1rem;
    margin-bottom: 1rem;
}

.district-header, .project-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.75rem;
}

.district-header h5, .project-header h5 {
    margin: 0;
    color: #2D5016;
}

.approval-rate, .project-status {
    font-size: 0.8rem;
    font-weight: 600;
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    background: #e8f5e8;
    color: #2D5016;
}

.district-stats, .project-details {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.district-stat, .project-detail {
    display: flex;
    justify-content: space-between;
    font-size: 0.9rem;
}

.stat-label, .detail-label {
    color: #64748b;
}

.stat-value, .detail-value {
    font-weight: 600;
    color: #374151;
}

@media (max-width: 768px) {
    .tab-buttons {
        flex-direction: column;
    }
    
    .stat-grid {
        grid-template-columns: 1fr;
    }
    
    .search-suggestions {
        position: fixed;
        top: auto;
        left: 1rem;
        right: 1rem;
        bottom: 1rem;
    }
}
`;

// Inject additional CSS
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalCSS;
document.head.appendChild(styleSheet);