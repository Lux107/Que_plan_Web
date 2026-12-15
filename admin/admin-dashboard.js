
const proposalsContainer = document.getElementById('proposalsContainer');
const reportsContainer = document.getElementById('reportsCommentsContainer');


// NAVEGACIÓN
const btnEventos = document.getElementById('btnEventos');
const btnComentarios = document.getElementById('btnComentarios');

const eventosAdmin = document.getElementById('eventosAdmin');
const comentariosAdmin = document.getElementById('comentariosAdmin');

// CUSTOM WEBSITE CONFIRMATION MODAL
function showConfirmModal(message) {
    return new Promise((resolve) => {

        // Create modal overlay
        const overlay = document.createElement('div');
        overlay.className = 'custom-modal-overlay';

        // Create modal box
        const modal = document.createElement('div');
        modal.className = 'custom-modal';

        // Modal title
        const title = document.createElement('h2');
        title.textContent = 'Confirm Action';

        // Modal message
        const text = document.createElement('p');
        text.textContent = message;

        // Buttons container
        const buttons = document.createElement('div');
        buttons.className = 'custom-modal-buttons';

        // Cancel button
        const cancelButton = document.createElement('button');
        cancelButton.textContent = 'Cancel';
        cancelButton.className = 'modal-cancel';

        // Confirm button
        const confirmButton = document.createElement('button');
        confirmButton.textContent = 'Confirm';
        confirmButton.className = 'modal-confirm';

        // Cancel action
        cancelButton.addEventListener('click', () => {
            overlay.remove();
            resolve(false);
        });

        // Confirm action
        confirmButton.addEventListener('click', () => {
            overlay.remove();
            resolve(true);
        });

        // Close when clicking outside the modal
        overlay.addEventListener('click', (event) => {
            if (event.target === overlay) {
                overlay.remove();
                resolve(false);
            }
        });

        // Assemble modal
        buttons.append(cancelButton, confirmButton);
        modal.append(title, text, buttons);
        overlay.appendChild(modal);

        // Add modal to website
        document.body.appendChild(overlay);
    });
}

// CUSTOM WEBSITE NOTIFICATION
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `custom-toast ${type}`;
    toast.textContent = message;

    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.add('show');
    });

    setTimeout(() => {
        toast.classList.remove('show');

        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3500);
}

if (btnEventos && btnComentarios && eventosAdmin && comentariosAdmin) {

    btnEventos.addEventListener('click', () => {
        eventosAdmin.hidden = false;
        comentariosAdmin.hidden = true;

        btnEventos.classList.add('active');
        btnComentarios.classList.remove('active');
    });

    btnComentarios.addEventListener('click', () => {
        eventosAdmin.hidden = true;
        comentariosAdmin.hidden = false;

        btnEventos.classList.remove('active');
        btnComentarios.classList.add('active');

        loadReports();
    });

} else {
    console.error('Admin navigation elements were not found.');
}


// ========================================
// LOAD COMMENT REPORTS
// ========================================

async function loadReports() {
    reportsContainer.innerHTML = '<p>Loading comment reports...</p>';

    try {
        const response = await fetch(
            '../api/api_admin.php?action=reports',
            {
                method: 'GET',
                credentials: 'include'
            }
        );

        const data = await response.json();

        if (response.status === 401) {
            window.location.href = 'admin-login.html';
            return;
        }

        if (!response.ok || !data.success) {
            throw new Error(data.error || 'Error loading reports');
        }

        displayReports(data.reportes);

    } catch (error) {
        console.error(error);

        reportsContainer.innerHTML =
            '<p>Error loading comment reports.</p>';
    }
}


// ========================================
// DISPLAY COMMENT REPORTS
// ========================================


function displayReports(reports) {
    reportsContainer.innerHTML = '';

    if (!reports || reports.length === 0) {
        reportsContainer.innerHTML =
            '<p>No pending comment reports.</p>';
        return;
    }

    reports.forEach(report => {

        const card = document.createElement('article');
        card.className = 'report-card';

        const title = document.createElement('h3');
        title.textContent = `Report #${report.reporte_id}`;

        const reason = document.createElement('p');
        reason.textContent = `Reason: ${report.motivo}`;

        const comment = document.createElement('p');
        comment.textContent = `Reported comment: ${report.comentario}`;

        const author = document.createElement('p');
        author.textContent = `Comment author: ${report.autor_comentario}`;

        const reporter = document.createElement('p');
        reporter.textContent = `Reported by: ${report.reportado_por}`;

        const event = document.createElement('p');
        event.textContent = `Event ID: ${report.evento_id}`;

        const description = document.createElement('p');
        description.textContent =
            `Additional information: ${report.descripcion || 'None'}`;

        const date = document.createElement('p');
        date.textContent = `Reported on: ${report.fecha_reporte}`;

        const actions = document.createElement('div');
        actions.className = 'report-actions';

        const reviewButton = document.createElement('button');
        reviewButton.textContent = 'Mark as reviewed';
        reviewButton.className = 'btn-approve';

        reviewButton.addEventListener('click', () => {
            moderateReport('review_report', report);
        });

        const dismissButton = document.createElement('button');
        dismissButton.textContent = 'Dismiss';
        dismissButton.className = 'btn-reject';

        dismissButton.addEventListener('click', () => {
            moderateReport('dismiss_report', report);
        });

        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete comment';
        deleteButton.className = 'btn-delete-comment';

        deleteButton.addEventListener('click', () => {
            moderateReport('delete_comment', report);
        });

        actions.append(reviewButton, dismissButton, deleteButton);

        card.append(
            title,
            reason,
            comment,
            author,
            reporter,
            event,
            description,
            date,
            actions
        );

        reportsContainer.appendChild(card);
    });
}

// CARGAR PROPUESTAS
async function loadProposals() {
    proposalsContainer.innerHTML = '<p>Loading proposals...</p>';

    try {
        const response = await fetch('../api/api_admin.php', {
            method: 'GET',
            credentials: 'include'
        });

        const data = await response.json();

        if (response.status === 401) {
            window.location.href = 'admin-login.html';
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || 'Error loading proposals');
        }

        displayProposals(data.propuestas);

    } catch (error) {
        console.error(error);
        proposalsContainer.innerHTML =
            '<p>Error loading proposals. Please try again.</p>';
    }
}

// APROBAR O RECHAZAR PROPUESTAS
async function reviewProposal(action, idPropuesta) {
    const message = action === 'approve'
        ? 'Are you sure you want to approve this event?'
        : 'Are you sure you want to reject this proposal?';

    const confirmed = await showConfirmModal(message);

    if (!confirmed) return;
    try {
        const response = await fetch('../api/api_admin.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                action: action,
                id_propuesta: idPropuesta
            })
        });

        const data = await response.json();

        if (!response.ok || data.success === false || data.error) {
            throw new Error(data.error || data.message || 'Action failed');
        }

        showToast(
            action === 'approve'
                ? 'Event approved successfully!'
                : 'Proposal rejected successfully!',
            'success'
        );

        loadProposals();

    } catch (error) {
        console.error(error);
        showToast(error.message || 'Could not process proposal.', 'error');
    }
}

// MOSTRAR PROPUESTAS
function displayProposals(proposals) {
    proposalsContainer.innerHTML = '';

    if (!proposals || proposals.length === 0) {
        proposalsContainer.innerHTML =
            '<p>No pending proposals.</p>';
        return;
    }

    proposals.forEach(proposal => {
        const card = document.createElement('article');
        card.className = 'proposal-card';

        const tags = proposal.etiquetas_generales || [];

        card.innerHTML = `
            <div class="proposal-content">
                <div class="proposal-header">
                    <h2></h2>
                    <span class="proposal-status">Pending</span>
                </div>

                <p><strong>Category:</strong> <span class="category"></span></p>
                <p><strong>Date:</strong> <span class="date"></span></p>
                <p><strong>Time:</strong> <span class="time"></span></p>
                <p><strong>Location:</strong> <span class="location"></span></p>
                <p><strong>Entrance:</strong> <span class="entrance"></span></p>
                <p><strong>Description:</strong></p>
                <p class="description"></p>
                <p><strong>General tags:</strong> <span class="general-tags"></span></p>
                <p><strong>Category tag:</strong> <span class="category-tag"></span></p>
                <p><strong>Submitted:</strong> <span class="submitted"></span></p>

                <div class="proposal-actions">
                    <button class="btn-approve">Approve</button>
                    <button class="btn-reject">Reject</button>
                </div>
            </div>

            <div class="proposal-image-container"></div>
        `;

        card.querySelector('h2').textContent = proposal.titulo;
        card.querySelector('.category').textContent = proposal.categoria;
        card.querySelector('.date').textContent = proposal.fecha;
        card.querySelector('.time').textContent = proposal.hora;
        card.querySelector('.location').textContent = proposal.lugar;
        card.querySelector('.entrance').textContent = proposal.entrada;
        card.querySelector('.description').textContent = proposal.descripcion;
        card.querySelector('.general-tags').textContent =
            tags.join(', ') || 'None';
        card.querySelector('.category-tag').textContent =
            proposal.etiqueta_categoria || 'None';
        card.querySelector('.submitted').textContent = proposal.enviado_en;

        const imageContainer = card.querySelector('.proposal-image-container');

        if (proposal.imagen_url) {
            try {
                const imageUrl = new URL(proposal.imagen_url);

                if (['http:', 'https:'].includes(imageUrl.protocol)) {
                    const image = document.createElement('img');

                    image.src = imageUrl.href;
                    image.alt = `Image for ${proposal.titulo}`;
                    image.loading = 'lazy';

                    image.style.width = '100%';
                    image.style.maxWidth = '400px';
                    image.style.borderRadius = '10px';
                    image.style.margin = '10px 0';

                    image.onerror = () => {
                        imageContainer.textContent = 'Image could not be loaded.';
                    };

                    imageContainer.appendChild(image);
                }
            } catch (error) {
                console.error('Invalid image URL:', error);
            }
        }

        proposalsContainer.appendChild(card);

        card.querySelector('.btn-approve').addEventListener('click', () => {
            console.log('APPROVE BUTTON CLICKED');
            console.log('Proposal ID:', proposal.id_propuesta);

            reviewProposal('approve', proposal.id_propuesta);
        });

        card.querySelector('.btn-reject').addEventListener('click', () => {
            reviewProposal('reject', proposal.id_propuesta);
        });
    });
}

loadProposals();

// ========================================
// MODERATE COMMENT REPORTS
// ========================================

async function moderateReport(action, report) {

    let message = '';

    if (action === 'review_report') {
        message = 'Mark this report as reviewed?';
    } else if (action === 'dismiss_report') {
        message = 'Dismiss this report?';
    } else {
        message = 'Are you sure you want to permanently delete this comment?';
    }

    // Custom confirmation modal
    const confirmed = await showConfirmModal(message);

    if (!confirmed) return;

    try {
        const response = await fetch('../api/api_admin.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                action: action,
                reporte_id: report.reporte_id,
                comentario_id: report.comentario_id
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || 'Moderation failed');
        }

        // Custom success toast
        showToast(data.message, 'success');

        loadReports();

    } catch (error) {
        console.error(error);

        // Custom error toast
        showToast(error.message || 'Moderation failed.', 'error');
    }
}