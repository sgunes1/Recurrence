/**
 * Responsive Dashboard Application
 * Supports TV displays and all screen sizes
 */

// ============================================
// NAVIGATION MANAGEMENT
// ============================================

class DashboardNavigation {
    constructor() {
        this.navItems = document.querySelectorAll('.nav-item');
        this.pages = document.querySelectorAll('.page');
        this.init();
    }

    init() {
        // Add click handlers to navigation items
        this.navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const pageId = item.dataset.page;
                this.navigateTo(pageId);
            });
        });

        // Handle browser back/forward navigation
        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.slice(1) || 'overview';
            this.navigateTo(hash, false);
        });

        // Initialize with hash or default page
        const initialPage = window.location.hash.slice(1) || 'overview';
        this.navigateTo(initialPage, false);
    }

    navigateTo(pageId, updateHash = true) {
        // Update navigation items
        this.navItems.forEach(item => {
            item.classList.toggle('active', item.dataset.page === pageId);
        });

        // Update pages
        this.pages.forEach(page => {
            page.classList.toggle('active', page.id === pageId);
        });

        // Update URL hash
        if (updateHash) {
            window.location.hash = pageId;
        }

        // Initialize map if switching to map page
        if (pageId === 'map' && !window.mapInitialized) {
            setTimeout(() => initializeMap(), 100);
        }
    }
}

// ============================================
// CLOCK / TIME DISPLAY
// ============================================

class ClockDisplay {
    constructor() {
        this.timeElements = document.querySelectorAll('.current-time');
        this.startClock();
    }

    startClock() {
        this.updateTime();
        setInterval(() => this.updateTime(), 1000);
    }

    updateTime() {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        };

        const timeString = now.toLocaleDateString('tr-TR', options);

        this.timeElements.forEach(el => {
            el.textContent = timeString;
        });
    }
}

// ============================================
// MAP INITIALIZATION (LEAFLET)
// ============================================

let map = null;
window.mapInitialized = false;

function initializeMap() {
    if (window.mapInitialized) return;

    const mapContainer = document.getElementById('leafletMap');
    if (!mapContainer) return;

    // Initialize map centered on Turkey
    map = L.map('leafletMap', {
        center: [39.0, 35.0],
        zoom: 6,
        zoomControl: true,
        attributionControl: true
    });

    // Add dark-themed tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);

    // Add sample markers
    addSampleMarkers();

    // Fix map sizing issues
    setTimeout(() => {
        map.invalidateSize();
    }, 200);

    window.mapInitialized = true;
}

function addSampleMarkers() {
    // Sample locations in Turkey
    const locations = [
        { lat: 41.0082, lng: 28.9784, name: 'Istanbul', info: 'Ana Merkez', status: 'active' },
        { lat: 39.9334, lng: 32.8597, name: 'Ankara', info: 'Bolge Ofisi', status: 'active' },
        { lat: 38.4192, lng: 27.1287, name: 'Izmir', info: 'Bolge Ofisi', status: 'active' },
        { lat: 37.0000, lng: 35.3213, name: 'Adana', info: 'Alt Ofis', status: 'warning' },
        { lat: 36.8969, lng: 30.7133, name: 'Antalya', info: 'Alt Ofis', status: 'active' },
        { lat: 40.1885, lng: 29.0610, name: 'Bursa', info: 'Alt Ofis', status: 'active' },
        { lat: 41.2867, lng: 36.33, name: 'Samsun', info: 'Bolge Ofisi', status: 'warning' },
        { lat: 37.8746, lng: 32.4932, name: 'Konya', info: 'Alt Ofis', status: 'active' }
    ];

    locations.forEach(loc => {
        // Create custom icon based on status
        const iconColor = loc.status === 'active' ? '#22c55e' : '#f59e0b';
        const customIcon = L.divIcon({
            className: 'custom-marker',
            html: `
                <div style="
                    background: ${iconColor};
                    width: 20px;
                    height: 20px;
                    border-radius: 50%;
                    border: 3px solid white;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.3);
                    animation: pulse 2s infinite;
                "></div>
            `,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });

        const marker = L.marker([loc.lat, loc.lng], { icon: customIcon }).addTo(map);

        // Create popup content
        const popupContent = `
            <div style="min-width: 150px; padding: 5px;">
                <h4 style="margin: 0 0 8px 0; color: #f8fafc; font-size: 16px;">${loc.name}</h4>
                <p style="margin: 0 0 5px 0; color: #94a3b8; font-size: 14px;">${loc.info}</p>
                <span style="
                    display: inline-block;
                    padding: 3px 10px;
                    border-radius: 20px;
                    font-size: 12px;
                    background: ${loc.status === 'active' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(245, 158, 11, 0.2)'};
                    color: ${loc.status === 'active' ? '#22c55e' : '#f59e0b'};
                ">${loc.status === 'active' ? 'Aktif' : 'Uyari'}</span>
            </div>
        `;

        marker.bindPopup(popupContent);
    });

    // Add custom CSS for marker animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pulse {
            0% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.2); opacity: 0.8; }
            100% { transform: scale(1); opacity: 1; }
        }
        .custom-marker {
            background: transparent !important;
            border: none !important;
        }
    `;
    document.head.appendChild(style);
}

// ============================================
// STATS ANIMATION
// ============================================

class StatsAnimator {
    constructor() {
        this.animateStats();
        this.startLiveUpdates();
    }

    animateStats() {
        const statValues = document.querySelectorAll('.stat-value');

        statValues.forEach(stat => {
            const finalValue = stat.textContent;

            // Check if it's a number we can animate
            if (/^[\d,]+$/.test(finalValue.replace(/,/g, ''))) {
                const numericValue = parseInt(finalValue.replace(/,/g, ''), 10);
                this.animateNumber(stat, 0, numericValue, 1500);
            }
        });
    }

    animateNumber(element, start, end, duration) {
        const range = end - start;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const current = Math.floor(start + range * easeOutQuart);

            element.textContent = current.toLocaleString('tr-TR');

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    startLiveUpdates() {
        // Simulate live data updates every 10 seconds
        setInterval(() => {
            this.updateRandomStat();
        }, 10000);
    }

    updateRandomStat() {
        const totalUsers = document.getElementById('totalUsers');
        const activeSessions = document.getElementById('activeSessions');

        if (totalUsers) {
            const currentUsers = parseInt(totalUsers.textContent.replace(/\./g, ''), 10);
            const change = Math.floor(Math.random() * 20) - 5;
            const newValue = Math.max(1000, currentUsers + change);
            this.animateNumber(totalUsers, currentUsers, newValue, 500);
        }

        if (activeSessions) {
            const currentSessions = parseInt(activeSessions.textContent.replace(/\./g, ''), 10);
            const change = Math.floor(Math.random() * 30) - 10;
            const newValue = Math.max(500, currentSessions + change);
            this.animateNumber(activeSessions, currentSessions, newValue, 500);
        }
    }
}

// ============================================
// RESPONSIVE HANDLER
// ============================================

class ResponsiveHandler {
    constructor() {
        this.handleResize();
        window.addEventListener('resize', () => this.handleResize());
    }

    handleResize() {
        const width = window.innerWidth;

        // Adjust map size if initialized
        if (map) {
            setTimeout(() => map.invalidateSize(), 100);
        }

        // Log screen info for debugging
        console.log(`Screen: ${width}x${window.innerHeight} | DPR: ${window.devicePixelRatio}`);
    }
}

// ============================================
// FULLSCREEN SUPPORT FOR TV KIOSK MODE
// ============================================

class FullscreenManager {
    constructor() {
        this.setupFullscreenToggle();
    }

    setupFullscreenToggle() {
        // Double-click anywhere to toggle fullscreen (useful for TV mode)
        document.addEventListener('dblclick', () => {
            this.toggleFullscreen();
        });

        // Keyboard shortcut (F11 alternative)
        document.addEventListener('keydown', (e) => {
            if (e.key === 'f' && e.ctrlKey) {
                e.preventDefault();
                this.toggleFullscreen();
            }
        });
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log('Fullscreen error:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }
}

// ============================================
// AUTO-REFRESH FOR TV DISPLAYS
// ============================================

class AutoRefresh {
    constructor(intervalMinutes = 30) {
        this.interval = intervalMinutes * 60 * 1000;
        this.startAutoRefresh();
    }

    startAutoRefresh() {
        // Auto-refresh page every 30 minutes (useful for TV displays)
        setTimeout(() => {
            location.reload();
        }, this.interval);
    }
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all components
    new DashboardNavigation();
    new ClockDisplay();
    new StatsAnimator();
    new ResponsiveHandler();
    new FullscreenManager();
    new AutoRefresh(30); // Auto-refresh every 30 minutes

    console.log('Dashboard initialized successfully');
    console.log('Tips:');
    console.log('- Double-click to toggle fullscreen');
    console.log('- Press Ctrl+F for fullscreen');
    console.log('- Page auto-refreshes every 30 minutes');
});

// Initialize map if overview is not the active page on load
window.addEventListener('load', () => {
    if (window.location.hash === '#map') {
        setTimeout(() => initializeMap(), 500);
    }
});
