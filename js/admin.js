// === DATOS INICIALES ===
// Fecha actual de referencia: 26 de diciembre de 2025
const clientsData = [
    {
        id: 1,
        name: 'María González',
        event: 'Boda',
        reservationDate: '2026-03-10',
        createdDate: '2025-11-23' // Vencido hace 3 días (creado hace 33 días)
    },
    {
        id: 2,
        name: 'Juan Pérez',
        event: 'Cumpleaños',
        reservationDate: '2026-04-05',
        createdDate: '2025-11-19' // Vencido hace 7 días (creado hace 37 días)
    },
    {
        id: 3,
        name: 'Ana Martínez',
        event: 'Aniversario',
        reservationDate: '2026-05-18',
        createdDate: '2025-11-11' // Vencido hace 15 días (creado hace 45 días)
    },
    {
        id: 4,
        name: 'Carlos Rodríguez',
        event: 'Corporativo',
        reservationDate: '2026-02-28',
        createdDate: '2025-12-24' // Vence en 2 días (creado hace 2 días)
    },
    {
        id: 5,
        name: 'Laura Fernández',
        event: 'Graduación',
        reservationDate: '2026-06-12',
        createdDate: '2025-12-21' // Vence en 5 días (creado hace 5 días)
    },
    {
        id: 6,
        name: 'Roberto Silva',
        event: 'Fiesta de 15',
        reservationDate: '2026-07-08',
        createdDate: '2025-12-11' // Vence en 15 días (creado hace 15 días)
    },
    {
        id: 7,
        name: 'Sofía Ramírez',
        event: 'Boda',
        reservationDate: '2026-08-15',
        createdDate: '2025-12-01' // Vence en 25 días (creado hace 25 días)
    },
    {
        id: 8,
        name: 'Diego Torres',
        event: 'Aniversario',
        reservationDate: '2026-03-22',
        createdDate: '2025-11-26' // Vence hoy (creado hace 30 días exactos)
    }
];


// === ELEMENTOS DEL DOM ===
const clientsList = document.getElementById('clientsList');
const filterMonth = document.getElementById('filterMonth');
const filterYear = document.getElementById('filterYear');
const btnExpired = document.getElementById('btnExpired');
const lightbox = document.getElementById('lightbox');
const lightboxBackdrop = document.getElementById('lightboxBackdrop');
const cancelBtn = document.getElementById('cancelBtn');
const confirmBtn = document.getElementById('confirmBtn');
const toast = document.getElementById('toast');

let currentClients = [...clientsData];
let clientToDelete = null;
let showOnlyExpired = false;


// === FUNCIONES DE VENCIMIENTO ===

// Calcular días hasta vencimiento (30 días desde createdDate)
function getDaysUntilExpiration(createdDate) {
    const created = new Date(createdDate + 'T00:00:00');
    const expirationDate = new Date(created);
    expirationDate.setDate(expirationDate.getDate() + 30);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffTime = expirationDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
}

// Obtener texto y clase CSS para el estado de vencimiento
function getExpirationStatus(daysUntilExpiration) {
    if (daysUntilExpiration > 7) {
        return {
            text: `Este presupuesto vence en ${daysUntilExpiration} días`,
            className: 'card__expiration--active'
        };
    } else if (daysUntilExpiration > 0) {
        return {
            text: `Este presupuesto vence en ${daysUntilExpiration} días`,
            className: 'card__expiration--warning'
        };
    } else if (daysUntilExpiration === 0) {
        return {
            text: 'Este presupuesto vence hoy',
            className: 'card__expiration--warning'
        };
    } else {
        const daysExpired = Math.abs(daysUntilExpiration);
        return {
            text: `Este presupuesto venció hace ${daysExpired} día${daysExpired !== 1 ? 's' : ''}`,
            className: 'card__expiration--expired'
        };
    }
}

// Verificar si un presupuesto está vencido
function isExpired(createdDate) {
    return getDaysUntilExpiration(createdDate) < 0;
}

// === POBLAR FILTROS DINÁMICAMENTE ===

// Generar opciones de meses basadas en las reservas existentes
function populateMonthFilter() {
    const monthNames = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    // Obtener meses únicos de las fechas de reserva
    const months = new Set();
    clientsData.forEach(client => {
        const date = new Date(client.reservationDate + 'T00:00:00');
        months.add(date.getMonth() + 1); // Mes 1-12
    });

    // Ordenar meses
    const sortedMonths = Array.from(months).sort((a, b) => a - b);

    // Generar opciones
    sortedMonths.forEach(month => {
        const option = document.createElement('option');
        option.value = month;
        option.textContent = monthNames[month - 1];
        filterMonth.appendChild(option);
    });
}

// Generar opciones de años basadas en las reservas existentes
function populateYearFilter() {
    // Obtener años únicos de las fechas de reserva
    const years = new Set();
    clientsData.forEach(client => {
        const year = client.reservationDate.substring(0, 4);
        years.add(year);
    });

    // Ordenar años de mayor a menor
    const sortedYears = Array.from(years).sort((a, b) => b - a);

    // Generar opciones
    sortedYears.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        filterYear.appendChild(option);
    });
}


// === NORMALIZAR TEXTO ===
function normalizeText(text) {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}


// === FORMATEAR FECHA ===
function formatDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    return date.toLocaleDateString('es-ES', options);
}

// === RENDERIZAR CLIENTES ===
function renderClients(clients) {
    if (clients.length === 0) {
        clientsList.innerHTML = '<div class="clients__empty">No se encontraron clientes</div>';
        return;
    }

    clientsList.innerHTML = clients.map(client => {
        const daysUntilExpiration = getDaysUntilExpiration(client.createdDate);
        const expirationStatus = getExpirationStatus(daysUntilExpiration);

        return `
        <article class="card" data-id="${client.id}">
          <div class="card__header">
            <h2 class="card__name">${client.name}</h2>
            <div class="card__event">${client.event}</div>
          </div>
          <div class="card__details">
            <div class="card__detail">
              <span class="card__label">Reserva:</span>
              <span>${formatDate(client.reservationDate)}</span>
            </div>
            <div class="card__detail">
              <span class="card__label">Creación:</span>
              <span>${formatDate(client.createdDate)}</span>
            </div>
          </div>
          <div class="card__expiration ${expirationStatus.className}">
            ${expirationStatus.text}
          </div>
          <div class="card__actions">
            <button class="card__btn edit" type="button" onclick="editClient(${client.id})">
              Editar
            </button>
            <button class="card__btn delete" type="button" onclick="openDeleteModal(${client.id})">
              Eliminar
            </button>
          </div>
        </article>
      `;
    }).join('');
}

// === FILTRAR CLIENTES ===
function filterClients() {
    const selectedMonth = filterMonth.value;
    const selectedYear = filterYear.value;

    let filtered = [...clientsData];

    // Filtro por vencidas
    if (showOnlyExpired) {
        filtered = filtered.filter(client => isExpired(client.createdDate));
    }

    // Filtro por mes
    if (selectedMonth) {
        filtered = filtered.filter(client => {
            const date = new Date(client.reservationDate + 'T00:00:00');
            return (date.getMonth() + 1).toString() === selectedMonth;
        });
    }

    // Filtro por año
    if (selectedYear) {
        filtered = filtered.filter(client =>
            client.reservationDate.startsWith(selectedYear)
        );
    }

    currentClients = filtered;
    renderClients(currentClients);
}


// === EDITAR CLIENTE ===
function editClient(id) {
    console.log('Editar cliente:', id);
    // Aquí iría la lógica de edición
}

// === ABRIR MODAL DE ELIMINACIÓN ===
function openDeleteModal(id) {
    clientToDelete = id;
    lightbox.classList.add('is-visible');
    document.body.style.overflow = 'hidden';
}

// === CERRAR MODAL ===
function closeModal() {
    lightbox.classList.remove('is-visible');
    document.body.style.overflow = '';
    clientToDelete = null;
}

// === ELIMINAR CLIENTE ===
function deleteClient() {
    if (!clientToDelete) return;

    const cardElement = document.querySelector(`[data-id="${clientToDelete}"]`);

    if (cardElement) {
        cardElement.classList.add('is-removing');

        setTimeout(() => {
            const index = clientsData.findIndex(c => c.id === clientToDelete);
            if (index !== -1) {
                clientsData.splice(index, 1);
            }

            filterClients();
            closeModal();
            showToast();
        }, 300);
    }
}

// === MOSTRAR TOAST ===
function showToast() {
    toast.classList.add('is-visible');
    setTimeout(() => {
        toast.classList.remove('is-visible');
    }, 3000);
}

// === EVENT LISTENERS ===
btnExpired.addEventListener('click', () => {
    showOnlyExpired = !showOnlyExpired;
    btnExpired.classList.toggle('is-active', showOnlyExpired);
    filterClients();
});

filterMonth.addEventListener('change', filterClients);
filterYear.addEventListener('change', filterClients);
cancelBtn.addEventListener('click', closeModal);
confirmBtn.addEventListener('click', deleteClient);
lightboxBackdrop.addEventListener('click', closeModal);

// === LIGHTBOX DE WHATSAPP ===
const whatsappLightbox = document.getElementById('whatsappLightbox');
const whatsappBackdrop = document.getElementById('whatsappBackdrop');
const whatsappNumber = document.getElementById('whatsappNumber');
const cancelWhatsAppBtn = document.getElementById('cancelWhatsAppBtn');
const confirmWhatsAppBtn = document.getElementById('confirmWhatsAppBtn');

// Abrir lightbox de WhatsApp
function openWhatsAppLightbox() {
    whatsappLightbox.classList.add('is-visible');
    document.body.style.overflow = 'hidden';
    whatsappNumber.value = '';
    whatsappNumber.focus();
}

// Cerrar lightbox de WhatsApp
function closeWhatsAppLightbox() {
    whatsappLightbox.classList.remove('is-visible');
    document.body.style.overflow = '';
    whatsappNumber.value = '';
}

// Enviar mensaje por WhatsApp
function sendWhatsAppLink() {
    const phoneNumber = whatsappNumber.value.trim();

    // Validar que se ingresó un número
    if (!phoneNumber) {
        alert('Por favor, ingresa un número de teléfono');
        whatsappNumber.focus();
        return;
    }

    // Validar que solo contenga números
    if (!/^\d+$/.test(phoneNumber)) {
        alert('El número de teléfono solo debe contener dígitos');
        whatsappNumber.focus();
        return;
    }

    // Formatear número con prefijo 54
    const formattedPhone = '54' + phoneNumber;

    // Obtener la URL actual y construir el link al formulario
    const currentUrl = window.location.href;
    const baseUrl = currentUrl.substring(0, currentUrl.lastIndexOf('/'));
    const formUrl = baseUrl + '/cliente.html';

    // Mensaje con salto de línea
    const message = `Hola, te envío el formulario para que elijas tu presupuesto, entra aquí:\n${formUrl}`;

    // Abrir WhatsApp
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');

    // Cerrar lightbox
    closeWhatsAppLightbox();
}

// Event listeners del lightbox de WhatsApp
cancelWhatsAppBtn.addEventListener('click', closeWhatsAppLightbox);
whatsappBackdrop.addEventListener('click', closeWhatsAppLightbox);
confirmWhatsAppBtn.addEventListener('click', sendWhatsAppLink);

// Permitir enviar con Enter
whatsappNumber.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendWhatsAppLink();
    }
});

// === INICIALIZACIÓN ===
populateMonthFilter();
populateYearFilter();
renderClients(currentClients);

