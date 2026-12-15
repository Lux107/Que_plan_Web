
const API_URL = '/api/api_eventos.php';
const TAGS_URL = '/api/api_etiquetas.php';

// ELEMENTOS HTML
const inputBusqueda = document.getElementById('inputBusqueda');
const resultados = document.getElementById('resultadosBusqueda');

const categoriasContainer = document.getElementById('categoriasContainer');
const generalesContainer = document.getElementById('etiquetasGeneralesContainer');
const categoriaTagsContainer = document.getElementById('etiquetasCategoriaContainer');

// Tag popups
const btnEtiquetasGenerales = document.getElementById('btnEtiquetasGenerales');
const btnEtiquetasCategoria = document.getElementById('btnEtiquetasCategoria');

const generalesBox = document.getElementById('etiquetasGeneralesBox');
const categoriaTagsBox = document.getElementById('etiquetasCategoriaBox');

const buscarEtiquetaGeneral = document.getElementById('buscarEtiquetaGeneral');
const buscarEtiquetaCategoria = document.getElementById('buscarEtiquetaCategoria');

const fechaDesde = document.getElementById('fechaDesde');
const fechaHasta = document.getElementById('fechaHasta');
const selectPrecio = document.getElementById('selectPrecio');
const selectOrden = document.getElementById('selectOrden');

const filtrosSeleccionados = document.getElementById('filtrosSeleccionados');
const contadorResultados = document.getElementById('contadorResultados');

const btnMasFiltros = document.getElementById('btnMasFiltros');
const filtrosAvanzados = document.getElementById('filtrosAvanzados');
const btnLimpiarFiltros = document.getElementById('btnLimpiarFiltros');

let temporizadorBusqueda;
let etiquetasGenerales = [];
let etiquetasCategoria = [];
let buscando = false;



// FECHA MÍNIMA: HOY
const hoy = new Date();
const hoyTexto = [
    hoy.getFullYear(),
    String(hoy.getMonth() + 1).padStart(2, '0'),
    String(hoy.getDate()).padStart(2, '0')
].join('-');




// RESTAURAR FILTROS
const parametros = new URLSearchParams(window.location.search);
const filtrosGuardados = JSON.parse(
    sessionStorage.getItem('filtrosBusqueda') || '{}'
);

let generalesSeleccionadas = new Set(
    (filtrosGuardados.generales || []).map(String)
);

let categoriaTagsSeleccionadas = new Set(
    (filtrosGuardados.categoriaTags || []).map(String)
);

inputBusqueda.value = parametros.get('q') ?? filtrosGuardados.q ?? '';

// Compatibilidad con enlaces antiguos de categoría
const nombresCategorias = {
    'Música': 1,
    'Arte': 2,
    'Cultural': 3,
    'Deportes': 4,
    'Gastronomía': 5,
    'Negocios': 6,
    'Educación': 7,
    'Tecnología': 8,
    'Familiares': 9,
    'Fiestas': 10,
    'Comunidad': 11,
    'Otros': 12
};

let categoriasIniciales = filtrosGuardados.categorias || [];

const categoriaURL = parametros.get('categoria');

if (categoriaURL && nombresCategorias[categoriaURL]) {
    categoriasIniciales = [String(nombresCategorias[categoriaURL])];
}

if (categoriaURL === 'Todas') {
    categoriasIniciales = [];
}

fechaDesde.value = filtrosGuardados.fechaDesde || hoyTexto;
fechaHasta.value = filtrosGuardados.fechaHasta || '';
selectPrecio.value = filtrosGuardados.precio || 'cualquiera';
selectOrden.value = filtrosGuardados.orden || 'fecha_asc';


// FUNCIONES PARA OBTENER FILTROS
function obtenerCategorias() {
    return [...categoriasContainer.querySelectorAll('input:checked')]
        .map(input => input.value);
}

function obtenerGenerales() {
    return [...generalesSeleccionadas];
}

function obtenerTagsCategoria() {
    return [...categoriaTagsSeleccionadas];
}

// APLICAR CATEGORÍAS GUARDADAS
categoriasContainer.querySelectorAll('input[type="checkbox"]').forEach(input => {
    input.checked = categoriasIniciales.includes(input.value);
});


// GUARDAR ESTADO ACTUAL
function guardarFiltros() {
    const filtros = {
        q: inputBusqueda.value,
        categorias: obtenerCategorias(),
        generales: obtenerGenerales(),
        categoriaTags: obtenerTagsCategoria(),
        fechaDesde: fechaDesde.value,
        fechaHasta: fechaHasta.value,
        precio: selectPrecio.value,
        orden: selectOrden.value
    };

    sessionStorage.setItem('filtrosBusqueda', JSON.stringify(filtros));
}

// APPLY CATEGORY COLORS
function aplicarColoresCategorias() {
    categoriasContainer.querySelectorAll('label').forEach(label => {
        const checkbox = label.querySelector('input');
        if (!checkbox) return;

        const etiqueta = etiquetasCategoria.find(
            e => String(e.id_categoria) === String(checkbox.value)
        );

        const color = etiqueta?.color_categoria || '#7F8C8D';

        label.style.backgroundColor = color;
        label.style.borderColor = color;
        label.style.color = '#fff';
    });
}

// CARGAR ETIQUETAS
async function cargarEtiquetas() {
    try {
        const categorias = [...categoriasContainer.querySelectorAll('input[type="checkbox"]')]
            .map(input => input.value);

        const params = new URLSearchParams();

        if (categorias.length > 0) {
            params.set('categorias', categorias.join(','));
        }

        const respuesta = await fetch(`${TAGS_URL}?${params.toString()}`);

        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }

        const datos = await respuesta.json();

        etiquetasGenerales = datos.generales || [];
        etiquetasCategoria = datos.categorias || [];
        aplicarColoresCategorias();
        mostrarEtiquetasGenerales();
        mostrarEtiquetasCategoria();

    } catch (error) {
        console.error('Error cargando etiquetas:', error);
        generalesContainer.textContent = 'No se pudieron cargar las etiquetas.';
        categoriaTagsContainer.textContent = 'No se pudieron cargar las etiquetas.';
    }
}


// MOSTRAR ETIQUETAS GENERALES
function mostrarEtiquetasGenerales() {
    const busqueda = buscarEtiquetaGeneral.value.toLowerCase().trim();

    generalesContainer.innerHTML = '';

    const filtradas = etiquetasGenerales.filter(etiqueta =>
        etiqueta.nombre.toLowerCase().includes(busqueda)
    );

    if (filtradas.length === 0) {
        generalesContainer.textContent = 'No se encontraron etiquetas.';
        return;
    }

    filtradas.forEach(etiqueta => {
        const label = document.createElement('label');
        const checkbox = document.createElement('input');

        checkbox.type = 'checkbox';
        checkbox.value = etiqueta.id_etiqueta;
        checkbox.checked = generalesSeleccionadas.has(String(etiqueta.id_etiqueta));

        checkbox.addEventListener('change', () => {
            const id = String(etiqueta.id_etiqueta);

            if (checkbox.checked) {
                generalesSeleccionadas.add(id);
            } else {
                generalesSeleccionadas.delete(id);
            }

            guardarFiltros();
            actualizarChips();
            buscarEventos();
        });

        label.append(checkbox, document.createTextNode(
            ` ${etiqueta.nombre} (${etiqueta.popularidad || 0})`
        ));

        generalesContainer.appendChild(label);
    });
}


// MOSTRAR ETIQUETAS DE CATEGORÍA
function mostrarEtiquetasCategoria() {
    const busqueda = buscarEtiquetaCategoria.value.toLowerCase().trim();

    categoriaTagsContainer.innerHTML = '';

    if (obtenerCategorias().length === 0) {
        categoriaTagsContainer.textContent =
            'Selecciona una categoría para ver sus etiquetas.';
        return;
    }

    const filtradas = etiquetasCategoria.filter(etiqueta =>
        etiqueta.nombre.toLowerCase().includes(busqueda)
    );

    if (filtradas.length === 0) {
        categoriaTagsContainer.textContent = 'No se encontraron etiquetas.';
        return;
    }

    filtradas.forEach(etiqueta => {
        const label = document.createElement('label');
        const checkbox = document.createElement('input');

        checkbox.type = 'checkbox';
        checkbox.value = etiqueta.id_etiqueta;
        checkbox.checked = categoriaTagsSeleccionadas.has(String(etiqueta.id_etiqueta));

        checkbox.addEventListener('change', () => {
            const id = String(etiqueta.id_etiqueta);

            if (checkbox.checked) {
                categoriaTagsSeleccionadas.add(id);
            } else {
                categoriaTagsSeleccionadas.delete(id);
            }

            guardarFiltros();
            actualizarChips();
            buscarEventos();
        });

        const color = etiqueta.color_categoria || '#ddd';

        label.style.backgroundColor = color;
        label.style.borderColor = color;
        label.style.color = '#fff';

        label.append(checkbox, document.createTextNode(
            ` ${etiqueta.nombre} (${etiqueta.popularidad || 0})`
        ));

        categoriaTagsContainer.appendChild(label);
    });
}


// CONSTRUIR PARÁMETROS DE BÚSQUEDA
function construirParametros() {
    const params = new URLSearchParams();

    params.set('q', inputBusqueda.value.trim());

    const categorias = obtenerCategorias();
    const generales = obtenerGenerales();
    const tagsCategoria = obtenerTagsCategoria();

    if (categorias.length) {
        params.set('categorias', categorias.join(','));
    }

    if (generales.length) {
        params.set('etiquetas_generales', generales.join(','));
    }

    if (tagsCategoria.length) {
        params.set('etiquetas_categoria', tagsCategoria.join(','));
    }

    if (fechaDesde.value) {
        params.set('fecha_desde', fechaDesde.value);
    }

    if (fechaHasta.value) {
        params.set('fecha_hasta', fechaHasta.value);
    }

    params.set('precio', selectPrecio.value);
    params.set('orden', selectOrden.value);

    return params;
}


// BUSCAR EVENTOS
async function buscarEventos() {
    if (buscando) return;

    buscando = true;
    resultados.textContent = 'Buscando eventos...';

    guardarFiltros();

    try {
        const params = construirParametros();
        const respuesta = await fetch(`${API_URL}?${params.toString()}`);

        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }

        const eventos = await respuesta.json();

        resultados.innerHTML = '';

        if (!Array.isArray(eventos) || eventos.length === 0) {
            resultados.textContent = 'No se encontraron eventos.';
            contadorResultados.textContent = '0 eventos encontrados';
            return;
        }

        contadorResultados.textContent =
            `${eventos.length} evento(s) encontrado(s)`;

        eventos.forEach(ev => {
            const card = document.createElement('article');
            card.className = 'card';

            // IMAGE CONTAINER
            const imagenContainer = document.createElement('div');
            imagenContainer.className = 'image-container';

            // Check if event is in the past
            const hoy = new Date();
            hoy.setHours(0, 0, 0, 0);

            const fechaEvento = new Date(ev.fecha + 'T00:00:00');

            if (fechaEvento < hoy) {
                card.classList.add('evento-pasado');

                const pasado = document.createElement('span');
                pasado.className = 'pasado-tag';
                pasado.textContent = 'EVENTO PASADO';

                imagenContainer.appendChild(pasado);
            }

            // IMAGE
            const imagen = document.createElement('img');
            imagen.src = ev.imagen_url || '';
            imagen.alt = ev.titulo || 'Evento';

            // PRICE BADGE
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
            categoria.style.color = '#fff';

            // TITLE
            const titulo = document.createElement('h3');
            titulo.textContent = ev.titulo || 'Sin título';

            // DATE
            const fecha = document.createElement('p');
            fecha.textContent = `📅 ${ev.fecha || 'Fecha por definir'}`;

            // TIME
            const hora = document.createElement('p');
            hora.textContent = `🕒 ${ev.hora || 'Hora por definir'}`;

            // LOCATION
            const lugar = document.createElement('p');
            lugar.textContent = `📍 ${ev.lugar || 'Lugar por definir'}`;
     
            // GENERAL TAGS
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

            // CATEGORY TAG
            if (ev.etiqueta_categoria) {
                const tag = document.createElement('span');
                tag.className = 'event-tag';
                tag.textContent = ev.etiqueta_categoria;
                tag.style.backgroundColor = color;
                tag.style.borderColor = color;
                tag.style.color = '#fff';
                etiquetas.appendChild(tag);
            }

            // VIEW DETAILS
            const verMas = document.createElement('p');
            verMas.className = 'ver-evento';
            verMas.textContent = 'Ver evento →';

            card.append(
                imagenContainer,
                categoria,
                titulo,
                fecha,
                hora,
                lugar,
                etiquetas,
                verMas
            );

            card.style.cursor = 'pointer';

            card.addEventListener('click', () => {
                guardarFiltros();
                sessionStorage.setItem('paginaAnterior', window.location.href);

                window.location.href =
                    `evento.html?id=${encodeURIComponent(ev.id)}`;
            });

            resultados.appendChild(card);
        });

    } catch (error) {
        console.error('Error buscando eventos:', error);
        resultados.textContent = 'Error al conectar con el servidor.';
    } finally {
        buscando = false;
        actualizarChips();
    }

    actualizarChips();
}


// FILTROS SELECCIONADOS
function actualizarChips() {
    filtrosSeleccionados.innerHTML = '';

    const chips = [];

    

    // SEARCH
    if (inputBusqueda.value.trim()) {
        chips.push({
            texto: `Búsqueda: ${inputBusqueda.value.trim()}`,
            color: '#334200',
            eliminar: () => inputBusqueda.value = ''
        });
    }

   

    // GENERAL TAGS
    obtenerGenerales().forEach(id => {
        const etiqueta = etiquetasGenerales.find(
            e => String(e.id_etiqueta) === id
        );

        chips.push({
            texto: etiqueta?.nombre || `Etiqueta ${id}`,
            color: '#1c4200',
            eliminar: () => generalesSeleccionadas.delete(id)
        });
    });

   

    // DATES
    if (fechaDesde.value) {
        chips.push({
            texto: `Desde: ${fechaDesde.value}`,
            color: '#074200',
            eliminar: () => fechaDesde.value = ''
        });
    }

    if (fechaHasta.value) {
        chips.push({
            texto: `Hasta: ${fechaHasta.value}`,
            color: '#00420f',
            eliminar: () => fechaHasta.value = ''
        });
    }

    // PRICE
    if (selectPrecio.value !== 'cualquiera') {
        chips.push({
            texto: selectPrecio.value === 'gratis' ? 'Gratis' : 'De pago',
            color: '#004222',
            eliminar: () => selectPrecio.value = 'cualquiera'
        });
    }

    // CATEGORIES
    obtenerCategorias().forEach(id => {
        const input = categoriasContainer.querySelector(`input[value="${id}"]`);

        chips.push({
            texto: input?.parentElement.textContent.trim() || `Categoría ${id}`,
            color: etiquetasCategoria.find(
                etiqueta => String(etiqueta.id_categoria) === String(id)
            )?.color_categoria || '#7F8C8D',
            eliminar: () => {
                if (input) input.checked = false;
            },
            actualizar: true
        });
    });

    // CATEGORY TAGS
    obtenerTagsCategoria().forEach(id => {
        const etiqueta = etiquetasCategoria.find(
            e => String(e.id_etiqueta) === id
        );

        chips.push({
            texto: etiqueta?.nombre || `Etiqueta ${id}`,
            color: etiqueta?.color_categoria || '#7F8C8D',
            eliminar: () => categoriaTagsSeleccionadas.delete(id)
        });
    });

    // CREATE CHIPS
    chips.forEach(chip => {
        const button = document.createElement('button');

        button.type = 'button';
        button.className = 'filter-chip';
        button.textContent = `${chip.texto} ×`;

        button.style.backgroundColor = `${chip.color}30`;
        button.style.borderColor = `${chip.color}80`;
        button.style.color = chip.color;

        button.addEventListener('click', async () => {
            chip.eliminar();

            if (chip.actualizar) {
                await actualizarEtiquetasYBuscar();
            } else {
                guardarFiltros();
                actualizarChips();
                buscarEventos();
            }
        });

        filtrosSeleccionados.appendChild(button);
    });
}


// CUANDO CAMBIAN LAS CATEGORÍAS
async function actualizarEtiquetasYBuscar() {
    await cargarEtiquetas();

    const disponibles = new Set(
        etiquetasCategoria.map(e => String(e.id_etiqueta))
    );

    categoriaTagsSeleccionadas = new Set(
        [...categoriaTagsSeleccionadas].filter(id => disponibles.has(id))
    );

    mostrarEtiquetasCategoria();

    guardarFiltros();
    actualizarChips();
    buscarEventos();
}


// MOSTRAR / OCULTAR FILTROS AVANZADOS
btnMasFiltros.addEventListener('click', () => {
    filtrosAvanzados.hidden = !filtrosAvanzados.hidden;
    btnMasFiltros.textContent = filtrosAvanzados.hidden
        ? '+ Más filtros'
        : '− Menos filtros';
});

// OPEN/CLOSE TAG POPUPS
btnEtiquetasGenerales.addEventListener('click', () => {
    generalesBox.hidden = !generalesBox.hidden;
    categoriaTagsBox.hidden = true;
});

btnEtiquetasCategoria.addEventListener('click', () => {
    categoriaTagsBox.hidden = !categoriaTagsBox.hidden;
    generalesBox.hidden = true;
});

// SEARCH TAGS
buscarEtiquetaGeneral.addEventListener('input', mostrarEtiquetasGenerales);
buscarEtiquetaCategoria.addEventListener('input', mostrarEtiquetasCategoria);

// EVENTOS DE LOS CONTROLES
inputBusqueda.addEventListener('input', () => {
    clearTimeout(temporizadorBusqueda);

    temporizadorBusqueda = setTimeout(() => {
        guardarFiltros();
        buscarEventos();
        actualizarChips();
    }, 300);
});

categoriasContainer.addEventListener('change', actualizarEtiquetasYBuscar);

[fechaDesde, fechaHasta, selectPrecio, selectOrden].forEach(elemento => {
    elemento.addEventListener('change', () => {
        guardarFiltros();
        buscarEventos();
    });
});

btnLimpiarFiltros.addEventListener('click', async () => {
    inputBusqueda.value = '';

    categoriasContainer.querySelectorAll('input').forEach(input => {
        input.checked = false;
    });

    fechaDesde.value = hoyTexto;
    fechaHasta.value = '';
    selectPrecio.value = 'cualquiera';
    selectOrden.value = 'fecha_asc';

    generalesSeleccionadas.clear();
    categoriaTagsSeleccionadas.clear();
    buscarEtiquetaGeneral.value = '';
    buscarEtiquetaCategoria.value = '';

    await cargarEtiquetas();

    sessionStorage.removeItem('filtrosBusqueda');

    guardarFiltros();
    actualizarChips();
    buscarEventos();
});


// INICIAR
async function iniciarBuscador() {

    await cargarEtiquetas();
        aplicarColoresCategorias();

    actualizarChips();
    buscarEventos();
}

iniciarBuscador();
