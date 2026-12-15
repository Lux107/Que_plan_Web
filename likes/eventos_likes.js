
const LIKES_API = '/api/api_likes.php';

async function cargarLikes(eventoId) {
    const boton = document.getElementById('btnLike');
    const contador = document.getElementById('likeCount');
    const mensaje = document.getElementById('likeMessage');

    if (!boton || !contador) return;

    try {
        // Check login and like status
        const respuesta = await fetch(
            `${LIKES_API}?action=status&evento_id=${eventoId}`,
            { credentials: 'same-origin' }
        );

        const datos = await respuesta.json();

        if (!datos.success) {
            boton.textContent = '♡ Iniciar sesión para dar Me gusta';
            boton.disabled = true;
            return;
        }

        boton.disabled = false;
        actualizarBotonLike(datos.liked);

        // Load total likes
        const respuestaConteo = await fetch(
            `${LIKES_API}?action=counts`,
            { credentials: 'same-origin' }
        );

        const datosConteo = await respuestaConteo.json();

        if (datosConteo.success) {
            const eventoLikes = datosConteo.counts.find(
                item => String(item.evento_id) === String(eventoId)
            );

            contador.textContent =
                `${eventoLikes ? eventoLikes.total : 0} Me gusta`;
        }

    } catch (error) {
        console.error('Error al cargar likes:', error);
    }

    boton.addEventListener('click', () => cambiarLike(eventoId));
}

function actualizarBotonLike(liked) {
    const boton = document.getElementById('btnLike');

    boton.textContent = liked ? '♥ Te gusta' : '♡ Me gusta';
    boton.classList.toggle('liked', liked);
}

async function cambiarLike(eventoId) {
    const boton = document.getElementById('btnLike');
    const mensaje = document.getElementById('likeMessage');

    const accion = boton.classList.contains('liked')
        ? 'unlike'
        : 'like';

    const datos = new FormData();
    datos.append('evento_id', eventoId);

    boton.disabled = true;

    try {
        const respuesta = await fetch(
            `${LIKES_API}?action=${accion}`,
            {
                method: 'POST',
                body: datos,
                credentials: 'same-origin'
            }
        );

        const resultado = await respuesta.json();

        if (!resultado.success) {
            mensaje.textContent = resultado.message;
            mensaje.hidden = false;
            return;
        }

        mensaje.hidden = true;

        actualizarBotonLike(accion === 'like');

        // Refresh like count
        await actualizarContador(eventoId);

    } catch (error) {
        console.error('Error al cambiar like:', error);
        mensaje.textContent = 'No se pudo actualizar el Me gusta.';
        mensaje.hidden = false;
    } finally {
        boton.disabled = false;
    }
}

async function actualizarContador(eventoId) {
    const contador = document.getElementById('likeCount');

    const respuesta = await fetch(
        `${LIKES_API}?action=counts`,
        { credentials: 'same-origin' }
    );

    const datos = await respuesta.json();

    if (datos.success) {
        const eventoLikes = datos.counts.find(
            item => String(item.evento_id) === String(eventoId)
        );

        contador.textContent =
            `${eventoLikes ? eventoLikes.total : 0} Me gusta`;
    }
}
