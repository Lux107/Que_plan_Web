
// ========================================
// QUE PLAN - ACCOUNT LIKES
// ========================================

const LIKES_API = '/api/api_likes.php';

// ========================================
// HTML ELEMENTS
// ========================================

let eventosFavoritos = [];

const contenedorFavoritos =
    document.getElementById('eventosFavoritos');

const categoriasFavoritos =
    document.getElementById('categoriasFavoritos');

const fechaDesdeFavoritos =
    document.getElementById('favoritosFechaDesde');

const fechaHastaFavoritos =
    document.getElementById('favoritosFechaHasta');

const limpiarFiltrosFavoritos =
    document.getElementById('limpiarFiltrosFavoritos');

// ========================================
// DATE
// ========================================

function obtenerFechaHoy() {
    const hoy = new Date();

    const year = hoy.getFullYear();
    const month = String(hoy.getMonth() + 1).padStart(2, '0');
    const day = String(hoy.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

// ========================================
// ACCOUNT EVENTS
// ========================================

// Load favorites when the account profile is ready.
document.addEventListener('account:profile-ready', function () {
    cargarEventosFavoritos();
});

// Clear favorites when the user logs out.
document.addEventListener('account:logged-out', function () {
    eventosFavoritos = [];

    if (contenedorFavoritos) {
        contenedorFavoritos.innerHTML = '';
    }

    if (categoriasFavoritos) {
        categoriasFavoritos.innerHTML = '';
    }
});

// ========================================
// LOAD FAVORITES
// ========================================

async function cargarEventosFavoritos() {
    if (!contenedorFavoritos) return;

    contenedorFavoritos.innerHTML =
        '<p>Cargando favoritos...</p>';

    try {
        const response = await fetch(
            `${LIKES_API}?action=my_likes`,
            {
                credentials: 'same-origin'
            }
        );

        const data = await response.json();

        if (!data.success) {
            throw new Error(
                data.message || 'No se pudieron cargar los favoritos.'
            );
        }

        eventosFavoritos = data.events || [];

        if (eventosFavoritos.length === 0) {
            contenedorFavoritos.innerHTML =
                '<p>Aún no tienes eventos favoritos. ¡Dale Me gusta a un evento para guardarlo!</p>';

            if (categoriasFavoritos) {
                categoriasFavoritos.innerHTML = '';
            }

            return;
        }

        if (fechaDesdeFavoritos) {
            fechaDesdeFavoritos.value = obtenerFechaHoy();
        }

        if (fechaHastaFavoritos) {
            fechaHastaFavoritos.value = '';
        }

        prepararCategoriasFavoritos();
        mostrarEventosFavoritos();

    } catch (error) {
        console.error('Error loading favorites:', error);

        contenedorFavoritos.innerHTML =
            '<p>Error al cargar tus favoritos.</p>';
    }
}

// ========================================
// CATEGORY FILTERS
// ========================================

function prepararCategoriasFavoritos() {
    if (!categoriasFavoritos) return;

    categoriasFavoritos.innerHTML = '';

    const categorias = [
        ...new Set(
            eventosFavoritos.map(ev => ev.categoria || 'Otros')
        )
    ].sort();

    categorias.forEach(nombre => {
        const evento = eventosFavoritos.find(
            ev => (ev.categoria || 'Otros') === nombre
        );

        const color = evento?.categoria_color || '#7F8C8D';

        const label = document.createElement('label');
        label.className = 'favorito-categoria-opcion';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = nombre;

        const texto = document.createElement('span');
        texto.textContent = nombre;
        texto.style.backgroundColor = color;
        texto.style.borderColor = color;

        checkbox.addEventListener(
            'change',
            mostrarEventosFavoritos
        );

        label.append(checkbox, texto);
        categoriasFavoritos.appendChild(label);
    });
}

// ========================================
// DISPLAY FAVORITES
// ========================================

function mostrarEventosFavoritos() {
    if (!contenedorFavoritos) return;

    const hoy = obtenerFechaHoy();

    const fechaDesde = fechaDesdeFavoritos?.value || hoy;
    const fechaHasta = fechaHastaFavoritos?.value || '';

    // Allow past events if the start date is earlier than today.
    const permitePasados = fechaDesde < hoy;

    const categoriasSeleccionadas = [
        ...document.querySelectorAll(
            '#categoriasFavoritos input:checked'
        )
    ].map(input => input.value);

    const filtrados = eventosFavoritos.filter(ev => {
        const fechaEvento = ev.fecha || '';

        if (!permitePasados && fechaEvento < hoy) {
            return false;
        }

        if (fechaDesde && fechaEvento < fechaDesde) {
            return false;
        }

        if (fechaHasta && fechaEvento > fechaHasta) {
            return false;
        }

        if (
            categoriasSeleccionadas.length > 0 &&
            !categoriasSeleccionadas.includes(ev.categoria || 'Otros')
        ) {
            return false;
        }

        return true;
    });

    contenedorFavoritos.innerHTML = '';

    if (filtrados.length === 0) {
        contenedorFavoritos.innerHTML =
            '<p>No se encontraron favoritos con estos filtros.</p>';
        return;
    }

    filtrados.forEach(ev => {
        const card = document.createElement('article');
        card.className = 'card favorito-card';

        const esPasado = ev.fecha < hoy;

        if (esPasado) {
            card.classList.add('evento-pasado');
        }

        // IMAGE
        const imagenContainer = document.createElement('div');
        imagenContainer.className = 'image-container';

        if (esPasado) {
            const pasado = document.createElement('span');
            pasado.className = 'pasado-tag';
            pasado.textContent = 'EVENTO PASADO';
            imagenContainer.appendChild(pasado);
        }

        const imagen = document.createElement('img');
        imagen.src = ev.imagen_url || '';
        imagen.alt = ev.titulo || 'Evento';

        const precio = document.createElement('span');
        precio.className = 'precio-tag';
        precio.textContent = ev.entrada || 'Consultar';

        imagenContainer.append(imagen, precio);

        // CATEGORY
        const categoria = document.createElement('span');
        categoria.className = 'category-tag';
        categoria.textContent = ev.categoria || 'Otros';

        const color = ev.categoria_color || '#7F8C8D';

        categoria.style.backgroundColor = color;
        categoria.style.borderColor = color;

        // TITLE
        const titulo = document.createElement('h3');
        titulo.textContent = ev.titulo || 'Sin título';

        // DATE, TIME AND LOCATION
        const fecha = document.createElement('p');
        fecha.textContent =
            `📅 ${ev.fecha || 'Fecha por definir'}`;

        const hora = document.createElement('p');
        hora.textContent =
            `🕒 ${ev.hora || 'Hora por definir'}`;

        const lugar = document.createElement('p');
        lugar.textContent =
            `📍 ${ev.lugar || 'Lugar por definir'}`;

        // TAGS
        const etiquetas = document.createElement('div');
        etiquetas.className = 'card-tags';

        if (Array.isArray(ev.etiquetas_generales)) {
            ev.etiquetas_generales.forEach(nombre => {
                const tag = document.createElement('span');
                tag.className = 'general-tag';
                tag.textContent = nombre;
                etiquetas.appendChild(tag);
            });
        }

        if (ev.etiqueta_categoria) {
            const tag = document.createElement('span');
            tag.className = 'event-tag';
            tag.textContent = ev.etiqueta_categoria;
            tag.style.backgroundColor = color;
            tag.style.borderColor = color;
            etiquetas.appendChild(tag);
        }

        // VIEW EVENT
        const verMas = document.createElement('p');
        verMas.className = 'ver-evento';
        verMas.textContent = 'Ver evento →';


        // TOGGLE FAVORITE
        const quitar = document.createElement('button');
        quitar.type = 'button';
        quitar.className = 'quitar-favorito';
        quitar.textContent = '♥ Quitar de favoritos';
        quitar.dataset.liked = 'true';

        quitar.addEventListener('click', async function (event) {
            event.stopPropagation();

            const estabaEnFavoritos = quitar.dataset.liked !== 'false';

            quitar.disabled = true;
            quitar.textContent = 'Actualizando...';

            const formData = new FormData();
            formData.append('evento_id', ev.id);

            try {
                const respuesta = await fetch(
                    `${LIKES_API}?action=${estabaEnFavoritos ? 'unlike' : 'like'}`,
                    {
                        method: 'POST',
                        body: formData,
                        credentials: 'same-origin'
                    }
                );

                const data = await respuesta.json();

                if (!respuesta.ok || !data.success) {
                    throw new Error(
                        data.message || 'No se pudo actualizar el favorito.'
                    );
                }

                // Change the button without removing the card.
                quitar.dataset.liked = estabaEnFavoritos ? 'false' : 'true';

                if (estabaEnFavoritos) {
                    quitar.textContent = '♡ Añadir a favoritos';
                    quitar.classList.add('favorito-desactivado');
                } else {
                    quitar.textContent = '♥ Quitar de favoritos';
                    quitar.classList.remove('favorito-desactivado');
                }

            } catch (error) {
                console.error('Error updating favorite:', error);
                alert(error.message || 'Error al actualizar el favorito.');
                quitar.textContent = estabaEnFavoritos
                    ? '♥ Quitar de favoritos'
                    : '♡ Añadir a favoritos';
            } finally {
                quitar.disabled = false;
            }
        });

        // ADD ELEMENTS TO CARD
        card.append(
            imagenContainer,
            categoria,
            titulo,
            fecha,
            hora,
            lugar,
            etiquetas,
            verMas,
            quitar
        );

        card.style.cursor = 'pointer';

        card.addEventListener('click', function () {
            window.location.href = `evento.html?id=${encodeURIComponent(ev.id)}`;
        });
        contenedorFavoritos.appendChild(card);
    });
}

// ========================================
// DATE FILTER EVENTS
// ========================================

if (fechaDesdeFavoritos) {
    fechaDesdeFavoritos.addEventListener(
        'change',
        mostrarEventosFavoritos
    );
}

if (fechaHastaFavoritos) {
    fechaHastaFavoritos.addEventListener(
        'change',
        mostrarEventosFavoritos
    );
}

// ========================================
// CLEAR FILTERS
// ========================================

if (limpiarFiltrosFavoritos) {
    limpiarFiltrosFavoritos.addEventListener('click', function () {
        if (fechaDesdeFavoritos) {
            fechaDesdeFavoritos.value = obtenerFechaHoy();
        }

        if (fechaHastaFavoritos) {
            fechaHastaFavoritos.value = '';
        }

        if (categoriasFavoritos) {
            categoriasFavoritos
                .querySelectorAll('input[type="checkbox"]')
                .forEach(checkbox => {
                    checkbox.checked = false;
                });
        }

        mostrarEventosFavoritos();
    });
}
