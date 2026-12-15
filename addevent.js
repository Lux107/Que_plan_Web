// ========================================
// CHECK LOGIN
// ========================================

document.body.style.visibility = 'hidden';

async function verificarSesion() {
    try {
        const response = await fetch('/api/api_cuenta.php?action=me', {
            credentials: 'same-origin'
        });

        const data = await response.json();

        if (!data.success) {
            window.location.replace('account.html');
            return;
        }

        document.body.style.visibility = 'visible';

    } catch (error) {
        window.location.replace('account.html');
    }
}

verificarSesion();


const form = document.getElementById('formEvento');

// Selected tags
let generalTags = [];
let categoryTag = null;

// Tag input elements
const generalInput = document.getElementById('generalTagInput');
const categoryInput = document.getElementById('categoryTagInput');

const generalSelected = document.getElementById('generalTagsSelected');
const categorySelected = document.getElementById('categoryTagSelected');

const generalSuggestions = document.getElementById('generalTagSuggestions');
const categorySuggestions = document.getElementById('categoryTagSuggestions');
const categorySelect = document.getElementById('categoria');

// Entrance price
const tipoEntrada = document.getElementById('tipoEntrada');
const contenedorPrecio = document.getElementById('contenedorPrecio');
const precioEntrada = document.getElementById('precioEntrada');

// Show price input only when paid
tipoEntrada.addEventListener('change', () => {
    const esPagado = tipoEntrada.value === 'pagado';

    contenedorPrecio.hidden = !esPagado;
    precioEntrada.required = esPagado;

    if (!esPagado) {
        precioEntrada.value = '';
    }
});
let generalRequest = 0;
let categoryRequest = 0;

// Normalize tag names to prevent duplicates
function normalizeTag(name) {
    return name.trim().toLocaleLowerCase('es');
}

// Render selected tags
function renderSelectedTags() {
    generalSelected.innerHTML = '';

    generalTags.forEach(tag => {
        const chip = document.createElement('span');
        chip.className = 'tag-chip';

        const name = document.createElement('span');
        name.textContent = tag;

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = '×';
        remove.setAttribute('aria-label', `Eliminar ${tag}`);

        remove.addEventListener('click', () => {
            generalTags = generalTags.filter(
                item => normalizeTag(item) !== normalizeTag(tag)
            );
            renderSelectedTags();
        });

        chip.append(name, remove);
        generalSelected.appendChild(chip);
    });

    categorySelected.innerHTML = '';

    if (categoryTag) {
        const chip = document.createElement('span');
        chip.className = 'tag-chip';

        const name = document.createElement('span');
        name.textContent = categoryTag;

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = '×';
        remove.setAttribute('aria-label', `Eliminar ${categoryTag}`);

        remove.addEventListener('click', () => {
            categoryTag = null;
            renderSelectedTags();
        });

        chip.append(name, remove);
        categorySelected.appendChild(chip);
    }
}

// Add a tag
function addTag(type, name) {
    const tag = name.trim();

    if (!tag) return;

    if (type === 'general') {
        if (generalTags.length >= 3) {
            alert('Solo puedes seleccionar 3 etiquetas generales.');
            return;
        }

        if (generalTags.some(item =>
            normalizeTag(item) === normalizeTag(tag)
        )) {
            return;
        }

        generalTags.push(tag);
        generalInput.value = '';
        generalSuggestions.hidden = true;

    } else {
        if (categoryTag) {
            alert('Solo puedes seleccionar 1 etiqueta de categoría.');
            return;
        }

        categoryTag = tag;
        categoryInput.value = '';
        categorySuggestions.hidden = true;
    }

    renderSelectedTags();
}

// Display suggestions
function renderSuggestions(type, data) {
    const isGeneral = type === 'general';

    const input = isGeneral ? generalInput : categoryInput;
    const container = isGeneral ? generalSuggestions : categorySuggestions;

    const matches = isGeneral
        ? (input.value.trim()
            ? data.generalesCoincidencias
            : data.generalesPopulares)
        : (input.value.trim()
            ? data.categoriaCoincidencias
            : data.categoriaPopulares);

    container.innerHTML = '';

    matches.forEach(tag => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'tag-suggestion';
        button.textContent = tag.nombre;

        button.addEventListener('click', () => {
            addTag(type, tag.nombre);
        });

        container.appendChild(button);
    });

    // Allow users to create a new tag
    const typed = input.value.trim();

    if (typed) {
        const exists = matches.some(tag =>
            normalizeTag(tag.nombre) === normalizeTag(typed)
        );

        if (!exists) {
            const createButton = document.createElement('button');
            createButton.type = 'button';
            createButton.className = 'tag-suggestion tag-create';
            createButton.textContent = `+ Crear "${typed}"`;

            createButton.addEventListener('click', () => {
                addTag(type, typed);
            });

            container.appendChild(createButton);
        }
    }

    if (container.children.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'tag-empty';
        empty.textContent = 'Todavía no hay etiquetas disponibles.';
        container.appendChild(empty);
    }

    container.hidden = false;
}

// Fetch suggestions from the API
async function loadSuggestions(type) {
    const isGeneral = type === 'general';

    const input = isGeneral ? generalInput : categoryInput;
    const container = isGeneral ? generalSuggestions : categorySuggestions;

    if (!isGeneral && !categorySelect.value) {
        container.hidden = true;
        return;
    }

    const requestNumber = isGeneral
        ? ++generalRequest
        : ++categoryRequest;

    const params = new URLSearchParams();

    if (categorySelect.value) {
        params.set('categoria', categorySelect.value);
    }

    if (input.value.trim()) {
        params.set('q', input.value.trim());
    }

    try {
        const response = await fetch(
            `api/api_etiquetas.php?${params.toString()}`
        );

        if (!response.ok) {
            throw new Error('Error al consultar las etiquetas');
        }

        const responseText = await response.text();
        console.log("SERVER RESPONSE:", responseText);

        const data = JSON.parse(responseText);

        // Ignore outdated requests
        if (isGeneral && requestNumber !== generalRequest) return;
        if (!isGeneral && requestNumber !== categoryRequest) return;

        renderSuggestions(type, data);

    } catch (error) {
        console.error('Error cargando etiquetas:', error);
        container.hidden = true;
    }
}

// General tag events
generalInput.addEventListener('focus', () => {
    loadSuggestions('general');
});

generalInput.addEventListener('input', () => {
    loadSuggestions('general');
});

generalInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
        event.preventDefault();
        addTag('general', generalInput.value);
    }
});

// Category tag events
categoryInput.addEventListener('focus', () => {
    loadSuggestions('category');
});

categoryInput.addEventListener('input', () => {
    loadSuggestions('category');
});

categoryInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
        event.preventDefault();
        addTag('category', categoryInput.value);
    }
});

// When the event category changes
categorySelect.addEventListener('change', () => {
    categoryTag = null;

    categoryInput.disabled = !categorySelect.value;
    categoryInput.placeholder = categorySelect.value
        ? 'Escribe o busca una etiqueta...'
        : 'Primero selecciona una categoría...';

    categoryInput.value = '';
    categorySuggestions.hidden = true;

    renderSelectedTags();
});

// Close suggestions when clicking outside
document.addEventListener('click', event => {
    if (!event.target.closest('#generalTagInput') &&
        !event.target.closest('#generalTagSuggestions')) {
        generalSuggestions.hidden = true;
    }

    if (!event.target.closest('#categoryTagInput') &&
        !event.target.closest('#categoryTagSuggestions')) {
        categorySuggestions.hidden = true;
    }
});


// ========================================
// IMAGE UPLOAD PREVIEW
// ========================================
const imageInput = document.getElementById('imagen_evento');
const imagePreviewContainer = document.getElementById('imagePreviewContainer');
const imagePreview = document.getElementById('imagePreview');
const removeImageButton = document.getElementById('removeImageButton');
let previewObjectUrl = null;

imageInput.addEventListener('change', () => {
    const file = imageInput.files[0];

    if (!file) {
        clearImagePreview();
        return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
        alert('Selecciona una imagen JPG, PNG o WebP.');
        imageInput.value = '';
        clearImagePreview();
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert('La imagen no puede superar los 5 MB.');
        imageInput.value = '';
        clearImagePreview();
        return;
    }

    clearImagePreview();
    previewObjectUrl = URL.createObjectURL(file);
    imagePreview.src = previewObjectUrl;
    imagePreviewContainer.hidden = false;
});

function clearImagePreview() {
    if (previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl);
        previewObjectUrl = null;
    }
    imagePreview.removeAttribute('src');
    imagePreviewContainer.hidden = true;
}

removeImageButton.addEventListener('click', () => {
    imageInput.value = '';
    clearImagePreview();
});

// ========================================
// INTERACTIVE LOCATION MAP (Leaflet)
// ========================================
const mapElement = document.getElementById('eventLocationMap');
const latitudeInput = document.getElementById('latitud');
const longitudeInput = document.getElementById('longitud');
const mapStatus = document.getElementById('mapLocationStatus');
const mapSearchInput = document.getElementById('mapSearchInput');
const mapSearchButton = document.getElementById('mapSearchButton');
const useMyLocationButton = document.getElementById('useMyLocation');

const defaultMapCenter = [-17.7833, -63.1821]; // Santa Cruz de la Sierra
const eventMap = L.map(mapElement).setView(defaultMapCenter, 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(eventMap);

let locationMarker = null;

function setEventLocation(lat, lng, zoom = 16) {
    const latitude = Number(lat);
    const longitude = Number(lng);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) ||
        latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
        return;
    }

    latitudeInput.value = latitude.toFixed(7);
    longitudeInput.value = longitude.toFixed(7);

    if (!locationMarker) {
        locationMarker = L.marker([latitude, longitude], { draggable: true }).addTo(eventMap);
        locationMarker.on('dragend', () => {
            const point = locationMarker.getLatLng();
            setEventLocation(point.lat, point.lng, 16);
        });
    } else {
        locationMarker.setLatLng([latitude, longitude]);
    }

    eventMap.setView([latitude, longitude], zoom);
    mapStatus.textContent = `Ubicación seleccionada: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
}

eventMap.on('click', (event) => {
    setEventLocation(event.latlng.lat, event.latlng.lng);
});

async function searchMapPlace() {
    const query = mapSearchInput.value.trim();
    if (!query) {
        mapStatus.textContent = 'Escribe un lugar o dirección para buscar.';
        return;
    }

    mapSearchButton.disabled = true;
    mapSearchButton.textContent = 'Buscando…';

    try {
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`;
        const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
        if (!response.ok) throw new Error('No se pudo realizar la búsqueda.');

        const results = await response.json();
        if (!results.length) {
            mapStatus.textContent = 'No se encontró el lugar. Prueba con otra búsqueda o toca el mapa.';
            return;
        }

        const result = results[0];
        setEventLocation(Number(result.lat), Number(result.lon), 16);
        mapStatus.textContent = `Encontrado: ${result.display_name}`;
    } catch (error) {
        mapStatus.textContent = error.message || 'Error buscando el lugar.';
    } finally {
        mapSearchButton.disabled = false;
        mapSearchButton.textContent = 'Buscar';
    }
}

mapSearchButton.addEventListener('click', searchMapPlace);
mapSearchInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
        event.preventDefault();
        searchMapPlace();
    }
});

useMyLocationButton.addEventListener('click', () => {
    if (!navigator.geolocation) {
        mapStatus.textContent = 'Tu navegador no permite obtener la ubicación.';
        return;
    }

    useMyLocationButton.disabled = true;
    mapStatus.textContent = 'Obteniendo tu ubicación…';

    navigator.geolocation.getCurrentPosition(
        position => {
            setEventLocation(position.coords.latitude, position.coords.longitude, 17);
            mapStatus.textContent = 'Tu ubicación actual fue seleccionada.';
            useMyLocationButton.disabled = false;
        },
        error => {
            mapStatus.textContent = error.code === 1
                ? 'Permite el acceso a tu ubicación en el navegador.'
                : 'No se pudo obtener la ubicación. Puedes seleccionar el punto en el mapa.';
            useMyLocationButton.disabled = false;
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
});

// Leaflet needs a size refresh after the form/page layout is ready.
window.addEventListener('load', () => eventMap.invalidateSize());

// ========================================
// SUBMIT EVENT PROPOSAL (multipart FormData)
// ========================================
form.addEventListener('submit', async function (event) {
    event.preventDefault();

    if (!latitudeInput.value || !longitudeInput.value) {
        alert('Selecciona la ubicación exacta del evento en el mapa.');
        mapElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
    }

    const entrada = precioEntrada.value.trim();
    const normalizedEntrada = tipoEntrada.value === 'gratis' ||
        (entrada !== '' && Number(entrada) === 0)
        ? 'Gratis'
        : /^\d+(\.\d+)?$/.test(entrada)
            ? `Bs. ${entrada}`
            : entrada;

    const formData = new FormData();
    formData.append('titulo', document.getElementById('titulo').value.trim());
    formData.append('categoria', categorySelect.value);
    formData.append('descripcion', document.getElementById('descripcion').value.trim());
    formData.append('fecha', document.getElementById('fecha').value);
    formData.append('hora', document.getElementById('hora').value);
    formData.append('lugar', document.getElementById('lugar').value.trim());
    formData.append('entrada', normalizedEntrada);
    formData.append('etiquetasGenerales', JSON.stringify(generalTags));
    formData.append('etiquetaCategoria', categoryTag || '');
    formData.append('latitud', latitudeInput.value);
    formData.append('longitud', longitudeInput.value);

    if (imageInput.files[0]) {
        formData.append('imagen_evento', imageInput.files[0]);
    }

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = 'Enviando propuesta…';

    try {
        const response = await fetch('api/api_propuestas.php', {
            method: 'POST',
            credentials: 'same-origin',
            body: formData
        });

        const data = await response.json();

        if (!response.ok || data.success === false) {
            throw new Error(data.error || 'No se pudo enviar la propuesta.');
        }

        document.getElementById('popupExito').style.display = 'flex';

        form.reset();
        contenedorPrecio.hidden = true;
        precioEntrada.required = false;
        clearImagePreview();

        generalTags = [];
        categoryTag = null;
        categoryInput.disabled = true;
        categoryInput.placeholder = 'Primero selecciona una categoría...';
        generalSuggestions.hidden = true;
        categorySuggestions.hidden = true;
        latitudeInput.value = '';
        longitudeInput.value = '';
        if (locationMarker) {
            eventMap.removeLayer(locationMarker);
            locationMarker = null;
        }
        eventMap.setView(defaultMapCenter, 13);
        mapStatus.textContent = 'Selecciona una ubicación en el mapa.';
        renderSelectedTags();

    } catch (error) {
        console.error('Error enviando propuesta:', error);
        alert(error.message || 'Error de conexión con el servidor.');
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Enviar propuesta';
    }
});


// Close popup
document.getElementById('cerrarPopup').addEventListener('click', function () {
    document.getElementById('popupExito').style.display = 'none';
});

// Open date/time picker when clicking the input
document.querySelectorAll(
    '#formEvento input[type="date"], #formEvento input[type="time"]'
).forEach(input => {
    input.addEventListener('click', () => {
        if (input.showPicker) {
            input.showPicker();
        }
    });
});
