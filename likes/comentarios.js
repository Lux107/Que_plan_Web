
const COMENTARIOS_API = '/api/api_comentarios.php';

const parametrosComentarios = new URLSearchParams(window.location.search);
const eventoComentariosId = parametrosComentarios.get('id');

let usuarioActualComentarios = null;

// Avatar emojis
const avataresComentarios = {
    1: '😀',
    2: '😎',
    3: '🐱',
    4: '🐸',
    5: '🦊',
    6: '🐼',
    7: '🐧',
    8: '🐰',
    9: '🐻',
    10: '👾'
};

// Report reasons
const motivosReporte = [
    'Spam',
    'Acoso',
    'Contenido ofensivo',
    'Información falsa',
    'Otro'
];

// Show feedback inline instead of browser pop-ups.
function mostrarAvisoComentario(contenedor, mensaje, tipo = 'error') {
    if (!contenedor) {
        contenedor = document.getElementById('comentarioFormulario')
            || document.getElementById('listaComentarios');
    }

    if (!contenedor) return;

    let aviso = contenedor.querySelector(':scope > .aviso-comentario');

    if (!aviso) {
        aviso = document.createElement('p');
        aviso.className = 'aviso-comentario';
        aviso.setAttribute('role', tipo === 'error' ? 'alert' : 'status');
        aviso.setAttribute('aria-live', 'polite');
        contenedor.prepend(aviso);
    }

    aviso.className = `aviso-comentario aviso-${tipo}`;
    aviso.setAttribute('role', tipo === 'error' ? 'alert' : 'status');
    aviso.textContent = mensaje;
    aviso.hidden = false;
}

// Check login
async function comprobarUsuarioComentarios() {
    try {
        const respuesta = await fetch('/api/api_cuenta.php?action=me', {
            credentials: 'same-origin'
        });

        const datos = await respuesta.json();

        if (datos.success) {
            usuarioActualComentarios = datos.user;
        }
    } catch (error) {
        console.error('Error comprobando sesión:', error);
    }

    mostrarFormularioComentarios();
    cargarComentarios();
}

// Show comment form or login message
function mostrarFormularioComentarios() {
    const contenedor = document.getElementById('comentarioFormulario');

    if (!usuarioActualComentarios) {
        contenedor.classList.add('comentario-login');

        contenedor.innerHTML = `
            <p>Inicia sesión para participar en la conversación.</p>
            <a href="account.html" class="comentario-login-link">
                Iniciar sesión →
            </a>
        `;
        return;
    }

    contenedor.classList.remove('comentario-login');

    contenedor.innerHTML = `
        <form id="formComentario">
            <textarea
                id="nuevoComentario"
                placeholder="Escribe un comentario..."
                maxlength="5000"
                required
            ></textarea>

                        <input
                type="text"
                name="website"
                tabindex="-1"
                autocomplete="off"
                aria-hidden="true"
                style="position:absolute;left:-9999px;width:1px;height:1px;"
            >

            <button type="submit">Publicar comentario</button>
        </form>
    `;

    document.getElementById('formComentario')
        .addEventListener('submit', publicarComentario);
}

// Load comments
async function cargarComentarios() {
    const contenedor = document.getElementById('listaComentarios');

    if (!eventoComentariosId) {
        contenedor.textContent = 'No se encontró el evento.';
        return;
    }

    try {
        const respuesta = await fetch(
            `${COMENTARIOS_API}?action=get&evento_id=${encodeURIComponent(eventoComentariosId)}`
        );

        const datos = await respuesta.json();

        if (!datos.success) {
            throw new Error(datos.message || 'No se pudieron cargar los comentarios.');
        }

        mostrarComentarios(datos.comentarios || []);

    } catch (error) {
        console.error(error);
        contenedor.textContent = 'Error al cargar los comentarios.';
    }
}

// Display comments and replies
function mostrarComentarios(comentarios) {
    const contenedor = document.getElementById('listaComentarios');
    contenedor.innerHTML = '';

    if (comentarios.length === 0) {
        contenedor.textContent = 'Todavía no hay comentarios. ¡Sé el primero!';
        return;
    }

    const mapa = new Map();

    comentarios.forEach(comentario => {
        mapa.set(String(comentario.id), {
            ...comentario,
            respuestas: []
        });
    });

    const principales = [];

    mapa.forEach(comentario => {
        if (
            comentario.comentario_padre_id &&
            mapa.has(String(comentario.comentario_padre_id))
        ) {
            mapa.get(String(comentario.comentario_padre_id))
                .respuestas.push(comentario);
        } else {
            principales.push(comentario);
        }
    });

    principales.forEach(comentario => {
        contenedor.appendChild(crearComentario(comentario));
    });
}

// Create a comment element
function crearComentario(comentario) {
    const elemento = document.createElement('div');
    elemento.className = 'comentario';

    const cabecera = document.createElement('div');
    cabecera.className = 'comentario-cabecera';

    const avatar = document.createElement('span');
    avatar.className = 'comentario-avatar';
    avatar.textContent = avataresComentarios[comentario.avatar_id] || '😀';

    const autor = document.createElement('strong');
    autor.textContent = comentario.nickname || 'Usuario';

    cabecera.append(avatar, autor);

    const texto = document.createElement('p');
    texto.className = 'comentario-texto';
    texto.textContent = comentario.comentario;

    const acciones = document.createElement('div');
    acciones.className = 'comentario-acciones';

    if (usuarioActualComentarios) {
        // Reply button
        const responder = document.createElement('button');
        responder.type = 'button';
        responder.textContent = 'Responder';

        responder.addEventListener('click', () => {
            mostrarFormularioRespuesta(elemento, comentario.id);
        });

        acciones.appendChild(responder);

        // Report button
        const reportar = document.createElement('button');
        reportar.type = 'button';
        reportar.textContent = '🚩 Reportar';

        reportar.addEventListener('click', () => {
            mostrarFormularioReporte(elemento, comentario.id, reportar);
        });

        acciones.appendChild(reportar);
    }

    // Delete own comment
    if (
        usuarioActualComentarios &&
        Number(usuarioActualComentarios.id) === Number(comentario.usuario_id)
    ) {
        const eliminar = document.createElement('button');
        eliminar.type = 'button';
        eliminar.textContent = 'Eliminar';
        eliminar.className = 'btn-eliminar';
        eliminar.dataset.comentarioId = String(comentario.id);

        eliminar.addEventListener('click', () => {
            eliminarComentario(comentario.id);
        });

        acciones.appendChild(eliminar);
    }

    elemento.append(cabecera, texto, acciones);

    // Replies
    if (comentario.respuestas.length > 0) {
        const respuestas = document.createElement('div');
        respuestas.className = 'comentario-respuestas';

        comentario.respuestas.forEach(respuesta => {
            respuestas.appendChild(crearComentario(respuesta));
        });

        elemento.appendChild(respuestas);
    }

    return elemento;
}

// Report form
function mostrarFormularioReporte(elemento, comentarioId, botonReportar) {
    if (elemento.querySelector('.form-reporte')) return;

    const formulario = document.createElement('form');
    formulario.className = 'form-reporte';

    const titulo = document.createElement('strong');
    titulo.textContent = 'Reportar comentario';

    const selector = document.createElement('select');
    selector.required = true;

    const opcionInicial = document.createElement('option');
    opcionInicial.value = '';
    opcionInicial.textContent = 'Selecciona un motivo';
    opcionInicial.disabled = true;
    opcionInicial.selected = true;

    selector.appendChild(opcionInicial);

    motivosReporte.forEach(motivo => {
        const opcion = document.createElement('option');
        opcion.value = motivo;
        opcion.textContent = motivo;
        selector.appendChild(opcion);
    });

    const descripcion = document.createElement('textarea');
    descripcion.placeholder = 'Explica el problema (opcional)...';
    descripcion.maxLength = 1000;

    const enviar = document.createElement('button');
    enviar.type = 'submit';
    enviar.textContent = 'Enviar reporte';

    const cancelar = document.createElement('button');
    cancelar.type = 'button';
    cancelar.textContent = 'Cancelar';

    cancelar.addEventListener('click', () => {
        formulario.remove();
    });

    formulario.append(
        titulo,
        selector,
        descripcion,
        enviar,
        cancelar
    );

    formulario.addEventListener('submit', async (e) => {
        e.preventDefault();

        await reportarComentario(
            comentarioId,
            selector.value,
            descripcion.value,
            formulario,
            botonReportar
        );
    });

    elemento.appendChild(formulario);
    selector.focus();
}

// Send report to API
async function reportarComentario(
    comentarioId,
    motivo,
    descripcion,
    formulario,
    botonReportar
) {
    try {
        const respuesta = await fetch(`${COMENTARIOS_API}?action=report`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                comentario_id: comentarioId,
                motivo: motivo,
                descripcion: descripcion.trim()
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok || !datos.success) {
            throw new Error(datos.message || 'No se pudo enviar el reporte.');
        }

        formulario.remove();

        botonReportar.textContent = '✓ Reportado';
        botonReportar.disabled = true;

        mostrarAvisoComentario(
            botonReportar.parentElement,
            'Reporte enviado correctamente. Gracias por ayudarnos a mantener la comunidad segura.',
            'success'
        );

    } catch (error) {
        mostrarAvisoComentario(
            formulario,
            error.message || 'No se pudo enviar el reporte.',
            'error'
        );
    }
}

// Reply form
function mostrarFormularioRespuesta(elemento, comentarioPadreId) {
    if (elemento.querySelector('.form-respuesta')) return;

    const formulario = document.createElement('form');
    formulario.className = 'form-respuesta';

    const textarea = document.createElement('textarea');
    textarea.placeholder = 'Escribe tu respuesta...';
    textarea.maxLength = 5000;
    textarea.required = true;

    const honeypot = document.createElement('input');
    honeypot.type = 'text';
    honeypot.name = 'website';
    honeypot.tabIndex = -1;
    honeypot.autocomplete = 'off';
    honeypot.setAttribute('aria-hidden', 'true');
    honeypot.style.position = 'absolute';
    honeypot.style.left = '-9999px';
    honeypot.style.width = '1px';
    honeypot.style.height = '1px';

    const boton = document.createElement('button');
    boton.type = 'submit';
    boton.textContent = 'Enviar';
    boton.className = 'btn-enviar-respuesta';

    formulario.append(textarea, honeypot, boton);

    formulario.addEventListener('submit', async (e) => {
        e.preventDefault();

        await enviarComentario(
            textarea.value,
            comentarioPadreId,
            formulario
        );    });

    elemento.appendChild(formulario);
    textarea.focus();
}

// Publish a comment
async function publicarComentario(e) {
    e.preventDefault();

    const textarea = document.getElementById('nuevoComentario');

    await enviarComentario(
        textarea.value,
        null,
        document.getElementById('formComentario')
    );
}

// Send comment to API
async function enviarComentario(
    texto,
    comentarioPadreId,
    formularioFeedback = null
) {    const comentario = texto.trim();

    if (!comentario) return;

    try {
        const respuesta = await fetch(`${COMENTARIOS_API}?action=add`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                evento_id: eventoComentariosId,
                comentario: comentario,
                comentario_padre_id: comentarioPadreId,
                website: formularioFeedback?.querySelector('[name="website"]')?.value || ''
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok || !datos.success) {
            throw new Error(datos.message || 'No se pudo publicar el comentario.');
        }

        await cargarComentarios();

        if (comentarioPadreId) {
            mostrarAvisoComentario(
                document.getElementById('listaComentarios'),
                'Respuesta publicada correctamente.',
                'success'
            );
        } else if (formularioFeedback) {
            const textareaFeedback = formularioFeedback.querySelector('textarea');

            if (textareaFeedback) {
                textareaFeedback.value = '';
            }

            mostrarAvisoComentario(
                formularioFeedback,
                'Comentario publicado correctamente.',
                'success'
            );
        }

    } catch (error) {
        mostrarAvisoComentario(
            formularioFeedback,
            error.message || 'No se pudo publicar el comentario.',
            'error'
        );
    }
    
}

// Delete own comment without browser pop-ups
async function eliminarComentario(comentarioId) {
    const botonEliminar = [...document.querySelectorAll('.btn-eliminar')]
        .find(b => b.dataset.comentarioId === String(comentarioId));

    const comentarioElemento = botonEliminar?.closest('.comentario');

    // First click: ask for confirmation inline
    if (String(eliminarComentario.confirmadoId || '') !== String(comentarioId)) {
        eliminarComentario.confirmadoId = String(comentarioId);

        mostrarAvisoComentario(
            comentarioElemento || document.getElementById('listaComentarios'),
            '¿Seguro que quieres eliminar este comentario? Pulsa “Eliminar” otra vez para confirmar.',
            'warning'
        );

        if (botonEliminar) {
            botonEliminar.textContent = 'Confirmar eliminación';
        }

        return;
    }

    // Second click: proceed with deletion
    eliminarComentario.confirmadoId = null;

    if (botonEliminar) {
        botonEliminar.textContent = 'Eliminando...';
    }

    try {
        const respuesta = await fetch(`${COMENTARIOS_API}?action=delete`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                comentario_id: comentarioId
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok || !datos.success) {
            throw new Error(
                datos.message || 'No se pudo eliminar el comentario.'
            );
        }

        cargarComentarios();

    } catch (error) {
        mostrarAvisoComentario(
            document.getElementById('listaComentarios'),
            error.message || 'No se pudo eliminar el comentario.',
            'error'
        );

        if (botonEliminar) {
            botonEliminar.textContent = 'Eliminar';
        }
    }
}

// Start
if (document.getElementById('listaComentarios')) {
    comprobarUsuarioComentarios();
}
