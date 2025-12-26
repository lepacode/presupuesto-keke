const CONFIG = {
    PRECIO_BASE: 52500,
    FIJOS: 2000000,
    REFUERZOS: {
        BARMAN: { min: 300, price: 30000, label: "Barman Adicional" },
        MOZOS: { min: 350, price: 50000, label: "Jefe de Mozos" }
    }
};

function getCoeficiente(invitados) {
    if (invitados < 100) return 1.20;
    if (invitados <= 119) return 1.20;
    if (invitados <= 139) return 1.15;
    if (invitados <= 149) return 1.10;
    if (invitados <= 179) return 1.00;
    if (invitados <= 219) return 0.97;
    if (invitados <= 249) return 0.95;
    if (invitados <= 349) return 0.92;
    return 0.90;
}

const fmt = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0 });

const dom = {
    inputs: document.querySelectorAll('input, select'),
    pax: document.getElementById('input_invitados'),
    tipo: document.getElementById('input_tipo'),
    wrapperOtro: document.getElementById('wrapper_otro'),
    inputOtroTexto: document.getElementById('input_otro_texto'),
    btnOtroOk: document.getElementById('btn_otro_ok'),
    btnOtroCancel: document.getElementById('btn_otro_cancel'),
    summaryPanel: document.getElementById('summary_panel'),
    clientName: document.getElementById('input_client_name'),
    clientPhone: document.getElementById('input_client_phone'),
    btnSendWhatsapp: document.getElementById('btn_send_whatsapp'),
    btnSave: document.getElementById('btn_save'),
    steps: {
        2: document.getElementById('sec_step_2'),
        3: document.getElementById('sec_step_3'),
        4: document.getElementById('sec_step_4'),
        5: document.getElementById('sec_step_5'),
        6: document.getElementById('sec_step_6'),
        7: document.getElementById('sec_step_7')
    },
    display: {
        total: document.getElementById('display_total'),
        totalBox: document.getElementById('summary_display_box'),
        totalLabel: document.getElementById('display_label_total'),
        sumPax: document.getElementById('sum_pax'),
        sumBaseVal: document.getElementById('sum_base_val'),
        sumCoeff: document.getElementById('sum_coeff'),
        sumDetails: document.getElementById('sum_details_list'),
        sumPerPax: document.getElementById('sum_per_pax'),
        islaStatus: document.getElementById('isla_status'),
        refuerzoVacio: document.getElementById('msg_refuerzos_vacio'),
        refuerzoActive: document.getElementById('msg_refuerzos_active')
    }
};


function updateUI() {
    const paxValue = parseInt(dom.pax.value) || 0;
    const tipoValue = dom.tipo.value;
    const coeff = getCoeficiente(paxValue);

    if (tipoValue === 'otro') {
        dom.wrapperOtro.classList.add('otro_wrapper_active');
    } else {
        dom.wrapperOtro.classList.remove('otro_wrapper_active');
    }

    const step1Ready = (paxValue >= 100 && tipoValue !== "");

    if (step1Ready) {
        dom.steps[2].classList.remove('section_group_locked');
        dom.steps[3].classList.remove('section_group_locked');
        dom.steps[4].classList.remove('section_group_locked');
    } else {
        Object.values(dom.steps).forEach(s => s.classList.add('section_group_locked'));
        resetSummary();
        return;
    }

    const islasChecked = document.querySelectorAll('input[name="isla"]:checked');
    const countIslas = islasChecked.length;
    const step4Ready = (countIslas >= 2 && countIslas <= 3);

    document.querySelectorAll('input[name="isla"]').forEach(i => {
        if (!i.checked) i.disabled = (countIslas >= 3);
    });

    if (step4Ready) {
        dom.steps[5].classList.remove('section_group_locked');
        dom.steps[6].classList.remove('section_group_locked');
        dom.steps[7].classList.remove('section_group_locked');
        dom.display.islaStatus.style.display = 'none';
        dom.display.totalBox.style.opacity = "1";
        dom.display.totalLabel.textContent = "Propuesta comercial activa";
    } else {
        dom.steps[5].classList.add('section_group_locked');
        dom.steps[6].classList.add('section_group_locked');
        dom.steps[7].classList.add('section_group_locked');
        dom.display.islaStatus.style.display = 'block';
        dom.display.totalBox.style.opacity = "0.3";
        dom.display.totalLabel.textContent = "Seleccione Islas para ver total";
    }

    let subtotalBase = CONFIG.PRECIO_BASE * paxValue * coeff;
    let totalExtras = CONFIG.FIJOS;
    let detailsHTML = `<div class="summary_item"><span>Servicios Fijos</span><span class="summary_item_val">${fmt.format(CONFIG.FIJOS)}</span></div>`;

    islasChecked.forEach(i => {
        const p = parseFloat(i.dataset.price);
        totalExtras += p;
        detailsHTML += `<div class="summary_item"><span>${i.closest('.option_card').querySelector('.option_name').textContent}</span><span class="summary_item_val">${fmt.format(p)}</span></div>`;
    });

    const plato = document.querySelector('input[name="plato"]:checked');
    const pPrice = parseFloat(plato.dataset.price) * paxValue;
    if (pPrice > 0) {
        totalExtras += pPrice;
        detailsHTML += `<div class="summary_item"><span>Mejora: ${plato.closest('.option_card').querySelector('.option_name').textContent}</span><span class="summary_item_val">${fmt.format(pPrice)}</span></div>`;
    }

    const barraSinCard = document.getElementById('card_barra_sin');
    if (tipoValue === 'quince') {
        barraSinCard.style.display = 'flex';
    } else {
        barraSinCard.style.display = 'none';
        document.querySelector('input[value="barra_sin"]').checked = false;
    }

    const bebidasChecked = document.querySelectorAll('input[name="bebida"]:checked');
    bebidasChecked.forEach(b => {
        const bp = parseFloat(b.dataset.price) * paxValue;
        totalExtras += bp;
        detailsHTML += `<div class="summary_item"><span>${b.closest('.option_card').querySelector('.option_name').textContent}</span><span class="summary_item_val">${fmt.format(bp)}</span></div>`;
    });

    let hasRefuerzos = false;
    if (paxValue >= CONFIG.REFUERZOS.BARMAN.min) {
        totalExtras += CONFIG.REFUERZOS.BARMAN.price;
        detailsHTML += `<div class="summary_item"><span>${CONFIG.REFUERZOS.BARMAN.label} <small class="auto_badge">AUTO</small></span><span class="summary_item_val">${fmt.format(CONFIG.REFUERZOS.BARMAN.price)}</span></div>`;
        hasRefuerzos = true;
    }
    if (paxValue >= CONFIG.REFUERZOS.MOZOS.min) {
        totalExtras += CONFIG.REFUERZOS.MOZOS.price;
        detailsHTML += `<div class="summary_item"><span>${CONFIG.REFUERZOS.MOZOS.label} <small class="auto_badge">AUTO</small></span><span class="summary_item_val">${fmt.format(CONFIG.REFUERZOS.MOZOS.price)}</span></div>`;
        hasRefuerzos = true;
    }

    dom.display.refuerzoVacio.style.display = hasRefuerzos ? 'none' : 'block';
    dom.display.refuerzoActive.style.display = hasRefuerzos ? 'block' : 'none';

    const grandTotal = subtotalBase + totalExtras;

    if (step4Ready) {
        dom.display.total.textContent = fmt.format(grandTotal);
        dom.display.sumPerPax.textContent = fmt.format(grandTotal / paxValue);
    } else {
        dom.display.total.textContent = "$ -";
        dom.display.sumPerPax.textContent = "$ 0";
    }

    dom.display.sumPax.textContent = paxValue;
    dom.display.sumBaseVal.textContent = fmt.format(subtotalBase);
    dom.display.sumCoeff.textContent = coeff.toFixed(2);
    dom.display.sumDetails.innerHTML = detailsHTML;

    document.querySelectorAll('.option_card').forEach(card => {
        const input = card.querySelector('input');
        if (input.checked) card.classList.add('option_card_active');
        else card.classList.remove('option_card_active');
    });
}

function resetSummary() {
    dom.display.total.textContent = "$ -";
    dom.display.sumPax.textContent = "0";
    dom.display.sumBaseVal.textContent = "$ 0";
    dom.display.sumDetails.innerHTML = "";
    dom.display.totalBox.style.opacity = "0.3";
}

dom.btnOtroOk.addEventListener('click', () => {
    const val = dom.inputOtroTexto.value.trim();
    if (val !== '') {
        const optOtro = dom.tipo.querySelector('option[value="otro"]');
        optOtro.textContent = val;
        optOtro.value = val;
        dom.tipo.value = val;
        dom.wrapperOtro.classList.remove('otro_wrapper_active');
        updateUI();
    }
});

dom.btnOtroCancel.addEventListener('click', () => {
    const optOtro = dom.tipo.querySelector('option[value!="casamiento"][value!="quince"][value!="18"][value!="egresado"][value!=""]');
    if (optOtro) {
        optOtro.textContent = "Otro";
        optOtro.value = "otro";
    }
    dom.tipo.value = '';
    dom.inputOtroTexto.value = '';
    dom.wrapperOtro.classList.remove('otro_wrapper_active');
    updateUI();
});

dom.inputs.forEach(i => {
    i.addEventListener('input', updateUI);
    i.addEventListener('change', updateUI);
});

// === FUNCIÓN PARA ENVIAR POR WHATSAPP ===
// Solo en index.html (no en cliente.html)
if (dom.btnSendWhatsapp) {
    dom.btnSendWhatsapp.addEventListener('click', () => {
        // Validar que los campos de cliente estén completos
        const clientName = dom.clientName.value.trim();
        const clientPhone = dom.clientPhone.value.trim();

        if (!clientName) {
            alert('Por favor, ingresa el nombre del cliente.');
            dom.clientName.focus();
            return;
        }

        if (!clientPhone) {
            alert('Por favor, ingresa el número de teléfono del cliente.');
            dom.clientPhone.focus();
            return;
        }

        // Validar que el presupuesto esté completo
        const paxValue = parseInt(dom.pax.value) || 0;
        const tipoValue = dom.tipo.value;
        const islasChecked = document.querySelectorAll('input[name="isla"]:checked');

        if (paxValue < 100 || !tipoValue) {
            alert('Por favor, completa el contexto del evento antes de enviar.');
            return;
        }

        if (islasChecked.length < 2 || islasChecked.length > 3) {
            alert('Por favor, selecciona entre 2 y 3 islas antes de enviar.');
            return;
        }

        // Formatear teléfono agregando prefijo 54
        const formattedPhone = '54' + clientPhone;

        // Recopilar datos del presupuesto
        const budgetData = collectBudgetData();

        // Generar y descargar PDF
        try {
            generatePDF(clientName, clientPhone, budgetData);
        } catch (error) {
            console.error('Error al generar PDF:', error);
            alert('Hubo un error al generar el PDF. Por favor, intenta nuevamente.');
            return;
        }

        // Abrir WhatsApp con mensaje predefinido
        const message = encodeURIComponent(`Hola ${clientName}, te envío el presupuesto para tu evento.`);
        const whatsappUrl = `https://wa.me/${formattedPhone}?text=${message}`;

        window.open(whatsappUrl, '_blank');
    });
}

// === FUNCIÓN PARA RECOPILAR DATOS DEL PRESUPUESTO ===
function collectBudgetData() {
    const paxValue = parseInt(dom.pax.value) || 0;
    const tipoValue = dom.tipo.value;
    const coeff = getCoeficiente(paxValue);

    // Tipo de evento
    let tipoEvento = tipoValue;
    if (tipoValue === 'casamiento') tipoEvento = 'Casamiento';
    else if (tipoValue === 'quince') tipoEvento = 'Fiesta de Quince';
    else if (tipoValue === '18') tipoEvento = 'Fiesta de 18';
    else if (tipoValue === 'egresado') tipoEvento = 'Egresado';
    else {
        const optOtro = dom.tipo.querySelector(`option[value="${tipoValue}"]`);
        tipoEvento = optOtro ? optOtro.textContent : tipoValue;
    }

    // Islas seleccionadas
    const islas = [];
    document.querySelectorAll('input[name="isla"]:checked').forEach(i => {
        const price = parseFloat(i.dataset.price);
        islas.push({
            nombre: i.closest('.option_card').querySelector('.option_name').textContent,
            precio: fmt.format(price)
        });
    });

    // Plato seleccionado
    const plato = document.querySelector('input[name="plato"]:checked');
    const pPrice = parseFloat(plato.dataset.price) * paxValue;
    let platoData = null;
    if (pPrice > 0) {
        platoData = {
            nombre: 'Mejora: ' + plato.closest('.option_card').querySelector('.option_name').textContent,
            precio: fmt.format(pPrice)
        };
    }

    // Bebidas seleccionadas
    const bebidas = [];
    document.querySelectorAll('input[name="bebida"]:checked').forEach(b => {
        const bp = parseFloat(b.dataset.price) * paxValue;
        bebidas.push({
            nombre: b.closest('.option_card').querySelector('.option_name').textContent,
            precio: fmt.format(bp)
        });
    });

    // Refuerzos automáticos
    const refuerzos = [];
    if (paxValue >= CONFIG.REFUERZOS.BARMAN.min) {
        refuerzos.push({
            nombre: CONFIG.REFUERZOS.BARMAN.label,
            precio: fmt.format(CONFIG.REFUERZOS.BARMAN.price)
        });
    }
    if (paxValue >= CONFIG.REFUERZOS.MOZOS.min) {
        refuerzos.push({
            nombre: CONFIG.REFUERZOS.MOZOS.label,
            precio: fmt.format(CONFIG.REFUERZOS.MOZOS.price)
        });
    }

    // Calcular totales
    let subtotalBase = CONFIG.PRECIO_BASE * paxValue * coeff;
    let totalExtras = CONFIG.FIJOS;

    islas.forEach(i => totalExtras += parseFloat(i.precio.replace(/[$.]/g, '')));
    if (pPrice > 0) totalExtras += pPrice;
    bebidas.forEach(b => totalExtras += parseFloat(b.precio.replace(/[$.]/g, '')));
    refuerzos.forEach(r => totalExtras += parseFloat(r.precio.replace(/[$.]/g, '')));

    const grandTotal = subtotalBase + totalExtras;

    return {
        tipoEvento,
        invitados: paxValue,
        islas,
        plato: platoData,
        bebidas,
        refuerzos,
        total: fmt.format(grandTotal),
        perPax: fmt.format(grandTotal / paxValue)
    };
}

// === FUNCIÓN PARA GUARDAR PRESUPUESTO ===
dom.btnSave.addEventListener('click', () => {
    // Validar que el presupuesto esté completo
    const paxValue = parseInt(dom.pax.value) || 0;
    const tipoValue = dom.tipo.value;
    const islasChecked = document.querySelectorAll('input[name="isla"]:checked');

    if (paxValue < 100 || !tipoValue) {
        alert('Por favor, completa el contexto del evento antes de guardar.');
        return;
    }

    if (islasChecked.length < 2 || islasChecked.length > 3) {
        alert('Por favor, selecciona entre 2 y 3 islas antes de guardar.');
        return;
    }

    // Recopilar datos del presupuesto
    const budgetData = collectBudgetData();

    // Agregar datos del cliente
    let clientName = 'Cliente';
    let clientPhone = 'Sin especificar';

    // Si existe el campo de nombre (index.html)
    if (dom.clientName) {
        clientName = dom.clientName.value.trim() || 'Cliente';
    } else {
        // Si no existe (cliente.html), obtener de sesión activa
        const sesion = JSON.parse(localStorage.getItem('sesion_activa'));
        if (sesion && sesion.nombre) {
            clientName = sesion.nombre;
        }
    }

    // Obtener teléfono
    if (dom.clientPhone) {
        clientPhone = dom.clientPhone.value.trim() || 'Sin especificar';
    }

    // Generar y descargar PDF
    try {
        generatePDF(clientName, clientPhone, budgetData);
    } catch (error) {
        console.error('Error al generar PDF:', error);
        alert('Hubo un error al generar el PDF. Por favor, intenta nuevamente.');
        return;
    }

    const presupuesto = {
        fecha: new Date().toISOString(),
        cliente: {
            nombre: clientName,
            telefono: clientPhone
        },
        presupuesto: budgetData,
        timestamp: Date.now()
    };

    // Obtener presupuestos guardados
    let presupuestos = JSON.parse(localStorage.getItem('presupuestos') || '[]');

    // Agregar nuevo presupuesto
    presupuestos.push(presupuesto);

    // Guardar en localStorage
    localStorage.setItem('presupuestos', JSON.stringify(presupuestos));

    // Iniciar temporizador de 30 días
    startCountdown();

    // Enviar WhatsApp automático (solo si existe la función - cliente.html)
    if (typeof window.sendWhatsAppNotification === 'function') {
        window.sendWhatsAppNotification();
    }

    // Mostrar lightbox de éxito
    showSuccessLightbox();
});

// === FUNCIONES DEL LIGHTBOX DE ÉXITO ===
const successLightbox = document.getElementById('successLightbox');
const successBtn = document.getElementById('successBtn');

function showSuccessLightbox() {
    successLightbox.classList.add('is-visible');
    document.body.style.overflow = 'hidden';
}

function hideSuccessLightbox() {
    successLightbox.classList.remove('is-visible');
    document.body.style.overflow = '';
}

successBtn.addEventListener('click', hideSuccessLightbox);
successLightbox.querySelector('.success-lightbox__backdrop').addEventListener('click', hideSuccessLightbox);

// === TEMPORIZADOR DE CUENTA REGRESIVA (30 DÍAS) ===
const countdown_container = document.getElementById('countdown_container');
const countdown_days = document.getElementById('countdown_days');
const countdown_hours = document.getElementById('countdown_hours');
const countdown_minutes = document.getElementById('countdown_minutes');
const countdown_seconds = document.getElementById('countdown_seconds');

let countdownInterval = null;

// Iniciar temporizador al guardar
function startCountdown() {
    const now = Date.now();
    const expirationDate = now + (30 * 24 * 60 * 60 * 1000); // 30 días en milisegundos

    // Guardar fecha de expiración
    localStorage.setItem('presupuesto_expiration', expirationDate.toString());

    // Mostrar y actualizar temporizador
    countdown_container.style.display = 'block';
    updateCountdown();

    // Actualizar cada segundo
    if (countdownInterval) clearInterval(countdownInterval);
    countdownInterval = setInterval(updateCountdown, 1000);
}

// Actualizar valores del temporizador
function updateCountdown() {
    const expirationDate = parseInt(localStorage.getItem('presupuesto_expiration'));

    if (!expirationDate) {
        countdown_container.style.display = 'none';
        return;
    }

    const now = Date.now();
    const timeLeft = expirationDate - now;

    if (timeLeft <= 0) {
        // Presupuesto vencido
        countdown_days.textContent = '00';
        countdown_hours.textContent = '00';
        countdown_minutes.textContent = '00';
        countdown_seconds.textContent = '00';
        clearInterval(countdownInterval);
        return;
    }

    // Calcular tiempo restante
    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

    // Actualizar display
    countdown_days.textContent = String(days).padStart(2, '0');
    countdown_hours.textContent = String(hours).padStart(2, '0');
    countdown_minutes.textContent = String(minutes).padStart(2, '0');
    countdown_seconds.textContent = String(seconds).padStart(2, '0');
}

// Verificar si hay temporizador activo al cargar
function checkExistingCountdown() {
    const expirationDate = localStorage.getItem('presupuesto_expiration');

    if (expirationDate) {
        countdown_container.style.display = 'block';
        updateCountdown();
        countdownInterval = setInterval(updateCountdown, 1000);
    }
}

// Inicializar temporizador si existe
checkExistingCountdown();

// Exportar función para uso en botón Guardar
window.startCountdown = startCountdown;
