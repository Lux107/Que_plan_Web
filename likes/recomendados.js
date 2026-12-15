// ========================================
// API DE RECOMENDACIONES
// ========================================

const API_RECOMENDADOS = '/api/api_recomendados.php';

// ========================================
// CARGAR RECOMENDACIONES
// ========================================

async function cargarRecomendados() {
    const contenedor = document.getElementById('gridRecomendados');
    const mensaje = document.getElementById('mensajeRecomendados');

    if (!contenedor || !mensaje) return;

    contenedor.innerHTML = '';
    mensaje.textContent = '';

    try {
        const respuesta = await fetch(API_RECOMENDADOS, {
            credentials: 'same-origin'
        });

        const datos = await respuesta.json();

        // Usuario no conectado
        if (respuesta.status === 401) {
            mensaje.innerHTML = `
                <p>
                    🔒 ${datos.message}
                    <a href="account.html">Iniciar sesión</a>
                </p>
            `;
            return;
        }

        if (!respuesta.ok || !datos.success) {
            throw new Error(datos.message || 'Error al cargar recomendaciones');
        }

        // Mensaje según el tipo de recomendación
        mensaje.textContent = datos.message;

        // No hay eventos
        if (!datos.eventos || datos.eventos.length === 0) {
            contenedor.textContent =
                'Todavía no hay eventos recomendados para ti.';
            return;
        }

        // Mostrar tarjetas
        datos.eventos.forEach(ev => {
            contenedor.appendChild(crearTarjetaRecomendada(ev));
        });

    } catch (error) {
        console.error('Error al cargar recomendaciones:', error);

        contenedor.textContent =
            'No se pudieron cargar las recomendaciones.';
    }
}

// ========================================
// CREAR TARJETA DE RECOMENDACIÓN
// ========================================


function crearTarjetaRecomendada(ev) {
    const card = document.createElement('article');
    card.className = 'card';

    card.addEventListener('click', () => {
        sessionStorage.setItem(
            'paginaAnterior',
            window.location.href
        );

        window.location.href =
            `evento.html?id=${encodeURIComponent(ev.id)}`;
    });

    // IMAGEN
    const imagenWrapper = document.createElement('div');
    imagenWrapper.className = 'card-img-wrapper';

    const imagen = document.createElement('img');
    imagen.src = ev.imagen_url || '';
    imagen.alt = ev.titulo || 'Evento';

    imagen.onerror = () => {
        imagen.style.display = 'none';
    };

    // FECHA
    const fecha = document.createElement('span');
    fecha.className = 'card-date-badge';
    fecha.textContent = ev.fecha || '';

    imagenWrapper.append(imagen, fecha);

    // CUERPO
    const cuerpo = document.createElement('div');
    cuerpo.className = 'card-body';

    // CATEGORÍA PRINCIPAL
    const categoria = document.createElement('span');
    categoria.className = 'card-badge';
    categoria.textContent = ev.categoria || '';

    if (ev.categoria_color) {
        categoria.style.backgroundColor = ev.categoria_color;
        categoria.style.color = '#fff';
    }

    // TÍTULO
    const titulo = document.createElement('h3');
    titulo.textContent = ev.titulo || 'Sin título';

    // ETIQUETAS
    const etiquetas = document.createElement('div');
    etiquetas.className = 'card-tags';

    // Etiqueta específica de categoría
    if (ev.etiqueta_categoria) {
        const tagCategoria = document.createElement('span');

        tagCategoria.className = 'event-tag category-tag';
        tagCategoria.textContent = ev.etiqueta_categoria;

        tagCategoria.style.backgroundColor =
            ev.categoria_color || '#9B59B6';

        tagCategoria.style.color = '#fff';

        etiquetas.appendChild(tagCategoria);
    }

    // Etiquetas generales
    (ev.etiquetas_generales || []).forEach(nombre => {
        const tagGeneral = document.createElement('span');

        tagGeneral.className = 'event-tag general-tag';
        tagGeneral.textContent = nombre;

        etiquetas.appendChild(tagGeneral);
    });

    // INFORMACIÓN
    const informacion = document.createElement('p');
    informacion.className = 'card-info';

    informacion.textContent =
        `📍 ${ev.lugar || 'Lugar por definir'}\n` +
        `⏰ ${ev.hora || 'Hora por definir'}`;

    // FOOTER
    const pie = document.createElement('div');
    pie.className = 'card-footer';

    const entrada = document.createElement('span');
    entrada.textContent = `🎟️ ${ev.entrada || 'Gratuita'}`;

    pie.appendChild(entrada);

    // MONTAJE
    cuerpo.append(
        categoria,
        titulo,
        etiquetas,
        informacion,
        pie
    );

    card.append(imagenWrapper, cuerpo);

    return card;
}


// ========================================
// INICIAR
// ========================================

cargarRecomendados();