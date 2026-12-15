const modalTerminos = document.getElementById('terminos');
const checkTerminos = document.getElementById('checkTerminos');
const btnAceptarTerminos = document.getElementById('btnAceptarTerminos');

if (localStorage.getItem('terminosQuePlan') !== 'si') {
    modalTerminos.showModal();
}

checkTerminos.addEventListener('change', () => {
    btnAceptarTerminos.disabled = !checkTerminos.checked;
});

btnAceptarTerminos.addEventListener('click', () => {
    localStorage.setItem('terminosQuePlan', 'si');
    modalTerminos.close();
});

modalTerminos.addEventListener('cancel', event => event.preventDefault());