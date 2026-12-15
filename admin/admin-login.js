
const form = document.getElementById('adminLoginForm');

form.addEventListener('submit', async function (event) {
    event.preventDefault();

    const usuario = document.getElementById('usuario').value;
    const contrasena = document.getElementById('contrasena').value;
    const errorMessage = document.getElementById('loginError');

    errorMessage.textContent = '';

    try {
        const response = await fetch('../api/api_admin.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                usuario: usuario,
                contrasena: contrasena
            })
        });

        const data = await response.json();

        if (!response.ok) {
            errorMessage.textContent = data.message;
            return;
        }

        window.location.href = 'admin-dashboard.html';

    } catch (error) {
        errorMessage.textContent = 'Error de conexión con el servidor.';
        console.error(error);
    }
});
