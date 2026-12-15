
const API_URL = '/api/api_eventos.php';

let eventoActual = null;

// Get event ID from URL
const parametros = new URLSearchParams(window.location.search);
const eventoId = parametros.get('id');

// Return to the previous page
document.getElementById('btnVolver').addEventListener('click', (e) => {
    e.preventDefault();

    if (document.referrer && new URL(document.referrer).origin === window.location.origin) {
        window.history.back();
    } else {
        window.location.href = 'index.html';
    }
});
// Load event
async function cargarEvento() {
    const cargando = document.getElementById('cargando');
    const error = document.getElementById('error');
    const detalle = document.getElementById('eventoDetalle');

    if (!eventoId) {
        cargando.hidden = true;
        error.hidden = false;
        return;
    }

    try {
        const respuesta = await fetch(`${API_URL}?q=&categoria=Todas`);

        if (!respuesta.ok) {
            throw new Error('Error al consultar la API');
        }

        const eventos = await respuesta.json();

        if (!Array.isArray(eventos)) {
            throw new Error('Respuesta inválida de la API');
        }

        eventoActual = eventos.find(
            ev => String(ev.id) === String(eventoId)
        );

        if (!eventoActual) {
            throw new Error('Evento no encontrado');
        }

        mostrarEvento(eventoActual);

        cargando.hidden = true;
        detalle.hidden = false;

    } catch (err) {
        console.error(err);
        cargando.hidden = true;
        error.hidden = false;
    }
}

// Display event information
function mostrarEvento(ev) {
    document.title = `${ev.titulo || 'Evento'} | Que Plan`;

    document.getElementById('eventoImagen').src =
        ev.imagen_url || '';

    // Check if event has already happened
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const fechaEvento = new Date(ev.fecha + 'T00:00:00');
    const eventoPasado = fechaEvento < hoy;

    const detalle = document.getElementById('eventoDetalle');
    detalle.classList.toggle('evento-finalizado', eventoPasado);

    // Event status badge
    const imagen = document.getElementById('eventoImagen');
    const contenedorImagen = imagen.parentElement;

    contenedorImagen.querySelector('.estado-evento')?.remove();

    if (eventoPasado) {
        const badge = document.createElement('span');
        badge.className = 'estado-evento';
        badge.textContent = 'EVENTO PASADO';
        contenedorImagen.appendChild(badge);
    }

    document.getElementById('eventoCategoria').textContent =
        ev.categoria || '';

    document.getElementById('eventoCategoria').style.backgroundColor =
        ev.categoria_color || '#9B59B6';

    document.getElementById('eventoTitulo').textContent =
        ev.titulo || 'Sin título';

    document.getElementById('eventoFecha').textContent =
        ev.fecha || 'Fecha por definir';

    document.getElementById('eventoHora').textContent =
        ev.hora || 'Hora por definir';

    document.getElementById('eventoLugar').textContent =
        ev.lugar || 'Lugar por definir';

    document.getElementById('eventoEntrada').textContent =
        ev.entrada || 'Gratuita';

    document.getElementById('eventoDescripcion').textContent =
        ev.descripcion || 'Sin descripción disponible.';

    // Tags
    const etiquetas = document.getElementById('eventoEtiquetas');
    etiquetas.innerHTML = '';

    // Category-specific tag
    if (ev.etiqueta_categoria) {
        const tag = document.createElement('span');
        tag.className = 'event-tag category-tag';
        tag.textContent = ev.etiqueta_categoria;
        tag.style.backgroundColor = ev.categoria_color || '#9B59B6';
        tag.style.color = '#fff';
        etiquetas.appendChild(tag);
    }

    // General tags
    (ev.etiquetas_generales || []).forEach(nombre => {
        const tag = document.createElement('span');
        tag.className = 'event-tag general-tag';
        tag.textContent = nombre;
        etiquetas.appendChild(tag);
    });

    // Google Maps
    const mapsQuery = encodeURIComponent(
        `${ev.lugar || ''}, Santa Cruz de la Sierra, Bolivia`
    );

    document.getElementById('eventoMapa').src =
        `https://www.google.com/maps?q=${mapsQuery}&output=embed`;

    document.getElementById('btnGoogleMaps').href =
        `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

    // Prepare poster
    prepararPoster(ev);
    cargarLikes(ev.id);
}

// Prepare downloadable poster
function prepararPoster(ev) {
    const poster = document.getElementById('posterEvento');
    const posterImg = document.getElementById('posterImg');
    const posterContent = poster.querySelector('.poster-content');

    // Check if event has already happened
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const fechaEvento = new Date(ev.fecha + 'T00:00:00');
    const eventoPasado = fechaEvento < hoy;

    // Apply past event styling
    poster.classList.toggle('poster-finalizado', eventoPasado);

    // Image
    posterImg.crossOrigin = 'anonymous';
    posterImg.src = ev.imagen_url || '';

    // Category
    const categoria = document.getElementById('posterCategoria');

    categoria.textContent = ev.categoria || 'OTROS';
    categoria.style.backgroundColor = ev.categoria_color || '#7F8C8D';

    // Title
    document.getElementById('posterTitulo').textContent =
        ev.titulo || 'Evento sin título';

    // Format date
    let fechaFormateada = 'Fecha por definir';

    if (ev.fecha) {
        const [year, month, day] = ev.fecha.split('-');
        const fecha = new Date(Number(year), Number(month) - 1, Number(day));

        fechaFormateada = fecha.toLocaleDateString('es-BO', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    }

    // Event information
    document.getElementById('posterFecha').textContent =
        `📅 ${fechaFormateada}`;

    document.getElementById('posterHora').textContent =
        `⏰ ${ev.hora || 'Hora por definir'}`;

    document.getElementById('posterLugar').textContent =
        `📍 ${ev.lugar || 'Lugar por definir'}`;

    document.getElementById('posterEntrada').textContent =
        `🎟️ ${ev.entrada || 'Gratuita'}`;

    // Description
    document.getElementById('posterDescripcion').textContent =
        ev.descripcion || 'Sin descripción disponible.';

    // Tags
    const posterEtiquetas = document.getElementById('posterEtiquetas');
    posterEtiquetas.innerHTML = '';

    const todasLasEtiquetas = [
        ...(ev.etiqueta_categoria ? [ev.etiqueta_categoria] : []),
        ...(ev.etiquetas_generales || [])
    ];

    todasLasEtiquetas.forEach(nombre => {
        const tag = document.createElement('span');
        tag.textContent = nombre;
        posterEtiquetas.appendChild(tag);
    });

    // Past event badge
    posterContent.querySelector('.poster-estado')?.remove();

    if (eventoPasado) {
        const estado = document.createElement('div');
        estado.className = 'poster-estado';
        estado.textContent = 'EVENTO FINALIZADO';

        posterContent.prepend(estado);
    }
}

// Save poster as PNG
async function guardarEventoComoImagen() {
    if (!eventoActual) return;

    const poster = document.getElementById('posterEvento');
    const posterImg = document.getElementById('posterImg');

    try {
        if (posterImg.src) {
            await new Promise(resolve => {
                if (posterImg.complete) {
                    resolve();
                } else {
                    posterImg.onload = resolve;
                    posterImg.onerror = resolve;
                }
            });
        }

        const canvas = await html2canvas(poster, {
            scale: 2,
            useCORS: true,
            allowTaint: false,
            backgroundColor: '#ffffff',
            logging: true
        });

        const link = document.createElement('a');

        const nombre = (eventoActual.titulo || 'evento')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/gi, '-');

        link.download = `que-plan-${nombre}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();

    } catch (err) {
        console.error('Error al generar imagen:', err);
        alert('No se pudo generar la imagen. Intenta nuevamente.');
    }
}

// Share event
async function compartirEvento() {
    if (!eventoActual) return;

    const url = window.location.href;

    const datos = {
        title: eventoActual.titulo || 'Evento Que Plan',
        text: `¡Mira este evento en Que Plan! ${eventoActual.titulo || ''}`,
        url: url
    };

    try {
        if (navigator.share) {
            await navigator.share(datos);
        } else {
            await navigator.clipboard.writeText(url);
            alert('¡Enlace copiado!');
        }
    } catch (err) {
        if (err.name !== 'AbortError') {
            console.error('Error al compartir:', err);
        }
    }
}
// Share directly through WhatsApp
function compartirWhatsApp() {
    if (!eventoActual) return;

    const mensaje = `🎉 ¡Mira este evento en Que Plan!

📌 ${eventoActual.titulo}
📅 Fecha: ${eventoActual.fecha}
⏰ Hora: ${eventoActual.hora}
📍 Lugar: ${eventoActual.lugar}
🎟️ Entrada: ${eventoActual.entrada || 'Gratuita'}

¡Más información aquí!
${window.location.href}`;

    const whatsappURL =
        `https://wa.me/?text=${encodeURIComponent(mensaje)}`;

    window.open(whatsappURL, '_blank');
}
// Buttons
document.getElementById('btnGuardarImagen')
    .addEventListener('click', guardarEventoComoImagen);

document.getElementById('btnCompartir')
    .addEventListener('click', compartirEvento);

document.getElementById('btnWhatsApp')
    .addEventListener('click', compartirWhatsApp);

// Start
cargarEvento();
