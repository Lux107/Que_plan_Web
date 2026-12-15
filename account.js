
// ========================================
// QUE PLAN - ACCOUNT SYSTEM
// ========================================

const API_URL = '/api/api_cuenta.php';

// Avatar emojis
const avatars = {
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

// ========================================
// HTML ELEMENTS
// ========================================

const loginSection = document.getElementById('loginSection');
const registerSection = document.getElementById('registerSection');
const profileSection = document.getElementById('profileSection');

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

const loginMessage = document.getElementById('loginMessage');
const registerMessage = document.getElementById('registerMessage');

const heroTitle = document.getElementById('heroTitle');
const heroDescription = document.getElementById('heroDescription');

let currentUser = null;
let selectedAvatar = 1;

// ========================================
// DISPLAY MESSAGES
// ========================================

function showMessage(element, message, success = false) {
    element.textContent = message;
    element.className = success
        ? 'account-message success'
        : 'account-message error';
}

// ========================================
// SHOW DIFFERENT SCREENS
// ========================================

function showLogin() {
    loginSection.classList.remove('hidden');
    registerSection.classList.add('hidden');
    profileSection.classList.add('hidden');

    heroTitle.textContent = 'Mis Eventos';
    heroDescription.textContent =
        'Inicia sesión para acceder a tu cuenta de Que Plan.';
}

function showRegister() {
    loginSection.classList.add('hidden');
    registerSection.classList.remove('hidden');
    profileSection.classList.add('hidden');

    heroTitle.textContent = 'Crear cuenta';
    heroDescription.textContent =
        'Forma parte de la comunidad de Que Plan.';
}

function showProfile(user) {
    currentUser = user;

    loginSection.classList.add('hidden');
    registerSection.classList.add('hidden');
    profileSection.classList.remove('hidden');

    document.getElementById('profileNickname').textContent =
        user.nickname;

    document.getElementById('profileAvatar').textContent =
        avatars[user.avatar_id] || avatars[1];

    heroTitle.textContent = 'Mi Perfil';
    heroDescription.textContent =
        'Bienvenido a tu cuenta de Que Plan.';

    // Tell the likes script that the profile is ready.
    document.dispatchEvent(new Event('account:profile-ready'));
}

// ========================================
// API REQUEST
// ========================================

async function accountRequest(action, method = 'GET', formData = null) {
    const options = {
        method,
        credentials: 'same-origin'
    };

    if (formData) {
        options.body = formData;
    }

    const response = await fetch(
        `${API_URL}?action=${action}`,
        options
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error de conexión.');
    }

    return data;
}

// ========================================
// LOGIN
// ========================================

loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    showMessage(loginMessage, 'Iniciando sesión...');

    try {
        const formData = new FormData(loginForm);

        const data = await accountRequest('login', 'POST', formData);

        if (!data.success) {
            showMessage(loginMessage, data.message);
            return;
        }

        showProfile(data.user);

    } catch (error) {
        showMessage(loginMessage, 'No se pudo conectar con el servidor.');
        console.error(error);
    }
});

// ========================================
// REGISTER
// ========================================

registerForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    showMessage(registerMessage, 'Creando cuenta...');

    const formData = new FormData(registerForm);
    formData.set('avatar', selectedAvatar);

    try {
        const data = await accountRequest('register', 'POST', formData);

        if (!data.success) {
            showMessage(registerMessage, data.message);
            return;
        }

        showProfile(data.user);

    } catch (error) {
        showMessage(registerMessage, 'No se pudo conectar con el servidor.');
        console.error(error);
    }
});

// ========================================
// SWITCH LOGIN / REGISTER
// ========================================

document.getElementById('showRegister')
    .addEventListener('click', showRegister);

document.getElementById('showLogin')
    .addEventListener('click', showLogin);

// ========================================
// AVATAR SELECTION
// ========================================

const registerAvatarButtons = document.querySelectorAll(
    '#registerAvatarGrid .avatar-option'
);

registerAvatarButtons.forEach(button => {
    button.addEventListener('click', function () {
        registerAvatarButtons.forEach(option =>
            option.classList.remove('selected')
        );

        this.classList.add('selected');

        selectedAvatar = Number(this.dataset.avatar);

        document.getElementById('registerAvatar').value =
            selectedAvatar;
    });
});

// ========================================
// PROFILE SETTINGS
// ========================================

const settingsPanel = document.getElementById('settingsPanel');

const settingsAvatarButtons = document.querySelectorAll(
    '#settingsAvatarGrid .avatar-option'
);

let selectedSettingsAvatar = null;

// Open and close settings
document.getElementById('showSettings')
    .addEventListener('click', function () {
        settingsPanel.classList.toggle('hidden');

        if (!settingsPanel.classList.contains('hidden') && currentUser) {
            selectedSettingsAvatar = Number(currentUser.avatar_id);

            settingsAvatarButtons.forEach(button => {
                button.classList.toggle(
                    'selected',
                    Number(button.dataset.avatar) === selectedSettingsAvatar
                );
            });
        }
    });

// Select a new avatar
settingsAvatarButtons.forEach(button => {
    button.addEventListener('click', function () {
        settingsAvatarButtons.forEach(option =>
            option.classList.remove('selected')
        );

        this.classList.add('selected');

        selectedSettingsAvatar = Number(this.dataset.avatar);
    });
});

// Save avatar
document.getElementById('saveAvatarButton')
    .addEventListener('click', async function () {
        const message = document.getElementById('settingsMessage');

        if (!selectedSettingsAvatar) {
            showMessage(message, 'Selecciona un avatar.');
            return;
        }

        const formData = new FormData();
        formData.append('avatar', selectedSettingsAvatar);

        try {
            showMessage(message, 'Guardando avatar...');

            const data = await accountRequest(
                'update_avatar',
                'POST',
                formData
            );

            if (!data.success) {
                showMessage(message, data.message);
                return;
            }

            showProfile(data.user);
            settingsPanel.classList.remove('hidden');

            showMessage(
                message,
                '¡Avatar actualizado correctamente!',
                true
            );

        } catch (error) {
            console.error(error);
            showMessage(message, 'No se pudo actualizar el avatar.');
        }
    });

// ========================================
// LOGOUT
// ========================================

document.getElementById('logoutButton')
    .addEventListener('click', async function () {
        try {
            const data = await accountRequest('logout', 'POST');

            if (data.success) {
                currentUser = null;
                loginForm.reset();

                // Tell the likes script to clear its display.
                document.dispatchEvent(new Event('account:logged-out'));

                showLogin();
            }

        } catch (error) {
            console.error('Logout error:', error);
            alert('No se pudo cerrar la sesión.');
        }
    });

// ========================================
// RECOMMENDED EVENTS
// ========================================

function escapeHTML(text) {
    return String(text ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[char]);
}

function getCreationDate(date) {
    if (!date) return 0;

    const parsed = Date.parse(String(date).replace(' ', 'T'));

    return Number.isNaN(parsed) ? 0 : parsed;
}

async function cargarEventosRecomendados() {
    const contenedor = document.getElementById('eventosUsuario');

    if (!contenedor) return;

    try {
        const respuesta = await fetch('/api/api_eventos.php');

        if (!respuesta.ok) {
            throw new Error('Error loading events');
        }

        const eventos = await respuesta.json();

        const eventosRecientes = [...eventos]
            .sort((a, b) =>
                getCreationDate(b.creado_en) - getCreationDate(a.creado_en)
            )
            .slice(0, 3);

        if (eventosRecientes.length === 0) {
            contenedor.innerHTML = '<p>No hay eventos disponibles.</p>';
            return;
        }

        contenedor.innerHTML = eventosRecientes.map(evento => `
            <article class="evento-reciente-card">
                ${evento.imagen_url
                ? `<img
                        class="evento-reciente-imagen"
                        src="${escapeHTML(evento.imagen_url)}"
                        alt="${escapeHTML(evento.titulo)}"
                    >`
                : `<div class="evento-reciente-placeholder">🎭</div>`
            }

                <div class="evento-reciente-info">
                    <span class="evento-reciente-categoria">
                        ${escapeHTML(evento.categoria || 'Evento')}
                    </span>

                    <h3>${escapeHTML(evento.titulo)}</h3>
                    <p>📍 ${escapeHTML(evento.lugar)}</p>
                    <p>📅 ${escapeHTML(evento.fecha)} · ${escapeHTML(evento.hora)}</p>
                </div>
            </article>
        `).join('');

    } catch (error) {
        console.error('Error loading recommended events:', error);

        contenedor.innerHTML =
            '<p>No se pudieron cargar los eventos.</p>';
    }
}

// ========================================
// CHECK EXISTING SESSION
// ========================================

async function checkSession() {
    try {
        const data = await accountRequest('me');

        if (data.success) {
            showProfile(data.user);
        } else {
            showLogin();
        }

    } catch (error) {
        console.error('Session check error:', error);
        showLogin();
    }
}

// ========================================
// START
// ========================================

document.addEventListener('DOMContentLoaded', function () {
    checkSession();
    cargarEventosRecomendados();
});
