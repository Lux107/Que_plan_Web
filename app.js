
const API_URL = '/api/api_eventos.php';


const inputBusqueda = document.getElementById('inputBusqueda');
const btnFiltrar = document.getElementById('btnFiltrar');

// Las categorías de nuestro proyecto
const categorias = [
    'Música',
    'Arte',
    'Cultural',
    'Deportes',
    'Gastronomía',
    'Negocios',
    'Educación',
    'Tecnología',
    'Familiares',
    'Fiestas',
    'Comunidad',
    'Otros'
];

// Obtener la fecha local en formato YYYY-MM-DD
function obtenerFechaLocal(fecha = new Date()) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
}

// Redirigir al buscador con el texto escrito
function irAlBuscador() {
    const busqueda = inputBusqueda.value.trim();

    if (!busqueda) {
        window.location.href = 'buscador.html';
        return;
    }

    window.location.href =
        `buscador.html?q=${encodeURIComponent(busqueda)}`;
}

// Cargar eventos desde PHP y MySQL
async function cargarEventos() {
    try {
        const respuesta = await fetch(`${API_URL}?q=&categoria=Todas`);

        if (!respuesta.ok) {
            throw new Error('Error al consultar la API');
        }

        const eventos = await respuesta.json();
        console.log('EVENTOS RECIBIDOS:', eventos);

        if (!Array.isArray(eventos)) {
            throw new Error('La respuesta de la API no es válida');
        }

        renderizarEventos(eventos);

    } catch (error) {
        console.error(error);

        const secciones = [
           
            'gridCategorias',
            'gridHoy',
            'gridManana',
            'gridFinSemana'
        ];

        secciones.forEach(id => {
            const contenedor = document.getElementById(id);
            if (contenedor) {
                contenedor.textContent =
                    'Error al conectar con el servidor.';
            }
        });
    }
}

// Crear una tarjeta de evento
function crearTarjeta(ev) {
    const card = document.createElement('article');
    card.className = 'card';

    card.addEventListener('click', () => {
        sessionStorage.setItem('paginaAnterior', window.location.href);

        window.location.href = `evento.html?id=${encodeURIComponent(ev.id)}`;
    });

    const imagenWrapper = document.createElement('div');
    imagenWrapper.className = 'card-img-wrapper';

    const imagen = document.createElement('img');
    imagen.crossOrigin = 'anonymous';
    imagen.src = ev.imagen_url || '';
    imagen.alt = ev.titulo || 'Evento';

    imagen.onerror = () => {
        console.error('Could not load image:', imagen.src);
    };

    const fecha = document.createElement('span');
    fecha.className = 'card-date-badge';
    fecha.textContent = ev.fecha || '';

    imagenWrapper.append(imagen, fecha);

    const cuerpo = document.createElement('div');
    cuerpo.className = 'card-body';

    const categoria = document.createElement('span');
    categoria.className = 'card-badge';
    categoria.textContent = ev.categoria || '';

    const titulo = document.createElement('h3');
    titulo.textContent = ev.titulo || 'Sin título';

    const informacion = document.createElement('p');
    informacion.className = 'card-info';

    informacion.textContent =
        `📍 ${ev.lugar || 'Lugar por definir'}\n⏰ ${ev.hora || 'Hora por definir'}`;

    const pie = document.createElement('div');
    pie.className = 'card-footer';

    const entrada = document.createElement('span');
    entrada.textContent = `🎟️ ${ev.entrada || 'Gratuita'}`;

    pie.append(entrada);
    const etiquetas = document.createElement('div');
    etiquetas.className = 'card-tags';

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

    cuerpo.append(categoria, titulo, etiquetas, informacion, pie);
    card.append(imagenWrapper, cuerpo);

    return card;
}

// Mostrar tarjetas dentro de una sección
function mostrarEventos(idSeccion, eventos) {
    const contenedor = document.getElementById(idSeccion);
    if (!contenedor) return;

    contenedor.innerHTML = '';

    if (eventos.length === 0) {
        contenedor.textContent = 'No hay eventos disponibles.';
        return;
    }

    eventos.forEach(ev => {
        contenedor.appendChild(crearTarjeta(ev));
    });
}

// Construir las categorías
function mostrarCategorias(eventos) {
    const contenedor = document.getElementById('gridCategorias');
    if (!contenedor) return;

    contenedor.innerHTML = '';

    categorias.forEach(nombre => {
        const cantidad = eventos.filter(
            ev => ev.categoria === nombre
        ).length;

        const boton = document.createElement('button');
        boton.className = 'categoria-box';

        const titulo = document.createElement('h3');
        titulo.textContent = nombre;

        const contador = document.createElement('p');
        contador.textContent = `${cantidad} eventos`;

        boton.append(titulo, contador);

        boton.addEventListener('click', () => {
            window.location.href =
                `buscador.html?categoria=${encodeURIComponent(nombre)}`;
        });

        contenedor.appendChild(boton);
    });
}

// Separar los eventos por fecha
function renderizarEventos(eventos) {
    const hoy = new Date();
    const fechaHoy = obtenerFechaLocal(hoy);

    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);

    const fechaManana = obtenerFechaLocal(manana);

    // Encontrar el sábado y domingo de este fin de semana
    const sabado = new Date(hoy);
    const diaSemana = hoy.getDay();

    const diasHastaSabado = (6 - diaSemana + 7) % 7;
    sabado.setDate(hoy.getDate() + diasHastaSabado);

    const domingo = new Date(sabado);
    domingo.setDate(sabado.getDate() + 1);

    const fechaSabado = obtenerFechaLocal(sabado);
    const fechaDomingo = obtenerFechaLocal(domingo);


    // Categorías
    mostrarCategorias(eventos);

    // Eventos de hoy
    mostrarEventos(
        'gridHoy',
        eventos.filter(ev => ev.fecha === fechaHoy)
    );

    // Eventos de mañana
    mostrarEventos(
        'gridManana',
        eventos.filter(ev => ev.fecha === fechaManana)
    );

    // Eventos del fin de semana
    mostrarEventos(
        'gridFinSemana',
        eventos.filter(ev =>
            ev.fecha >= fechaSabado &&
            ev.fecha <= fechaDomingo
        )
    );
}



// Buscador: redirigir en vez de filtrar aquí
if (btnFiltrar && inputBusqueda) {
    btnFiltrar.addEventListener('click', irAlBuscador);

    inputBusqueda.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            irAlBuscador();
        }
    });
}

// Abrir y cerrar las secciones
document.querySelectorAll('.section-toggle').forEach(boton => {
    boton.addEventListener('click', () => {
        const id = boton.dataset.target;
        const contenido = document.getElementById(id);

        const estaAbierto =
            boton.getAttribute('aria-expanded') === 'true';

        boton.setAttribute('aria-expanded', String(!estaAbierto));
        contenido.style.display = estaAbierto ? 'none' : '';

        const flecha = boton.querySelector('.toggle-arrow');
        flecha.textContent = estaAbierto ? '▶' : '▼';
    });
});

// Iniciar la página
cargarEventos();

