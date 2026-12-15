
// Center map on Santa Cruz
const mapa = L.map('mapa').setView([-17.7833, -63.1821], 12);

// CARTO map tiles
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
}).addTo(mapa);

// Prevent HTML injection in popup content
function escapeHTML(text) {
    return String(text ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[char]);
}

// Create a colored pin
function crearIcono(color) {
    return L.divIcon({
        className: '',
        html: `
            <svg width="36" height="44" viewBox="0 0 36 44"
                 xmlns="http://www.w3.org/2000/svg">
                <path
                    d="M18 1 C8.6 1 1 8.6 1 18
                       C1 29 18 43 18 43
                       C18 43 35 29 35 18
                       C35 8.6 27.4 1 18 1Z"
                    fill="${color}"
                    stroke="white"
                    stroke-width="2"
                />
                <circle cx="18" cy="17" r="6" fill="white"/>
            </svg>
        `,
        iconSize: [36, 44],
        iconAnchor: [18, 44],
        popupAnchor: [0, -44]
    });
}

// Load events
fetch('/api/api_eventos.php')
    .then(response => {
        if (!response.ok) throw new Error('API error');
        return response.json();
    })
    .then(eventos => {

        eventos.forEach(evento => {

            if (evento.latitud == null || evento.longitud == null) {
                return;
            }

            // Get category color
            const color = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(evento.categoria_color)
                ? evento.categoria_color
                : '#64748b';

            // Create marker
            const marcador = L.marker([
                Number(evento.latitud),
                Number(evento.longitud)
            ], {
                icon: crearIcono(color)
            }).addTo(mapa);

            // Open event page when marker is clicked
            marcador.on('click', () => {
                sessionStorage.setItem('paginaAnterior', window.location.href);

                window.location.href =
                    `evento.html?id=${encodeURIComponent(evento.id)}`;
            });
        });

    })
    .catch(error => {
        console.error('Error loading events:', error);
    });
