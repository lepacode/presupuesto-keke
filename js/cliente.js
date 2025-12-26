// === SISTEMA DE AUTENTICACIÓN ===

// Referencias DOM
const auth_screen = document.getElementById('auth_screen');
const app_screen = document.getElementById('app_screen');
const tab_login = document.getElementById('tab_login');
const tab_register = document.getElementById('tab_register');
const form_login = document.getElementById('form_login');
const form_register = document.getElementById('form_register');
const login_error = document.getElementById('login_error');
const register_error = document.getElementById('register_error');
const user_greeting = document.getElementById('user_greeting');
const btn_logout = document.getElementById('btn_logout');

// === VERIFICAR SESIÓN AL CARGAR ===
function checkSession() {
    const sesion = JSON.parse(localStorage.getItem('sesion_activa'));

    if (sesion && sesion.nombre) {
        showApp(sesion.nombre);
    } else {
        showAuth();
    }
}

// === MOSTRAR PANTALLA DE AUTENTICACIÓN ===
function showAuth() {
    auth_screen.style.display = 'flex';
    app_screen.style.display = 'none';
}

// === MOSTRAR APLICACIÓN ===
function showApp(nombre) {
    auth_screen.style.display = 'none';
    app_screen.style.display = 'block';
    user_greeting.textContent = `Hola, ${nombre}`;
}

// === CAMBIAR ENTRE TABS ===
tab_login.addEventListener('click', () => {
    tab_login.classList.add('auth__tab_active');
    tab_register.classList.remove('auth__tab_active');
    form_login.classList.remove('auth__form_hidden');
    form_register.classList.add('auth__form_hidden');
    hideErrors();
});

tab_register.addEventListener('click', () => {
    tab_register.classList.add('auth__tab_active');
    tab_login.classList.remove('auth__tab_active');
    form_register.classList.remove('auth__form_hidden');
    form_login.classList.add('auth__form_hidden');
    hideErrors();
});

// === OCULTAR MENSAJES DE ERROR ===
function hideErrors() {
    login_error.classList.remove('auth__error_visible');
    register_error.classList.remove('auth__error_visible');
    login_error.textContent = '';
    register_error.textContent = '';
}

// === MOSTRAR ERROR ===
function showError(element, message) {
    element.textContent = message;
    element.classList.add('auth__error_visible');
}

// === REGISTRO DE USUARIO ===
form_register.addEventListener('submit', (e) => {
    e.preventDefault();
    hideErrors();

    const nombre = document.getElementById('register_nombre').value.trim();
    const usuario = document.getElementById('register_usuario').value.trim();
    const password = document.getElementById('register_password').value;

    // Obtener usuarios existentes
    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

    // Verificar si el usuario ya existe
    const usuarioExiste = usuarios.find(u => u.usuario === usuario);

    if (usuarioExiste) {
        showError(register_error, 'Este usuario ya está registrado');
        return;
    }

    // Crear nuevo usuario
    const nuevoUsuario = {
        nombre: nombre,
        usuario: usuario,
        password: password
    };

    // Guardar usuario
    usuarios.push(nuevoUsuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));

    // Crear sesión automáticamente
    const sesion = {
        nombre: nombre,
        usuario: usuario
    };
    localStorage.setItem('sesion_activa', JSON.stringify(sesion));

    // Limpiar formulario
    form_register.reset();

    // Mostrar aplicación
    showApp(nombre);
});

// === INICIO DE SESIÓN ===
form_login.addEventListener('submit', (e) => {
    e.preventDefault();
    hideErrors();

    const usuario = document.getElementById('login_usuario').value.trim();
    const password = document.getElementById('login_password').value;

    // Obtener usuarios
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

    // Buscar usuario
    const usuarioEncontrado = usuarios.find(u =>
        u.usuario === usuario && u.password === password
    );

    if (!usuarioEncontrado) {
        showError(login_error, 'Usuario o contraseña incorrectos');
        return;
    }

    // Crear sesión
    const sesion = {
        nombre: usuarioEncontrado.nombre,
        usuario: usuarioEncontrado.usuario
    };
    localStorage.setItem('sesion_activa', JSON.stringify(sesion));

    // Limpiar formulario
    form_login.reset();

    // Mostrar aplicación
    showApp(usuarioEncontrado.nombre);
});

// === CERRAR SESIÓN ===
btn_logout.addEventListener('click', () => {
    // Eliminar sesión
    localStorage.removeItem('sesion_activa');

    // Volver a pantalla de autenticación
    showAuth();

    // Limpiar formularios
    form_login.reset();
    form_register.reset();
    hideErrors();
});

// === ENVIAR WHATSAPP AUTOMÁTICO AL GUARDAR ===
function sendWhatsAppNotification() {
    // Obtener sesión activa para el nombre
    const sesion = JSON.parse(localStorage.getItem('sesion_activa'));

    if (!sesion || !sesion.nombre) {
        console.error('No hay sesión activa');
        return;
    }

    // Número fijo de la empresa
    const empresaPhone = '543815411429';

    // Mensaje personalizado
    const mensaje = `Hola ya complete mi formulario mi nombre es ${sesion.nombre}`;

    // Abrir WhatsApp
    const whatsappUrl = `https://wa.me/${empresaPhone}?text=${encodeURIComponent(mensaje)}`;
    window.open(whatsappUrl, '_blank');
}

// === INICIALIZAR ===
checkSession();

// === EXPORTAR FUNCIÓN PARA USO EN INDEX.JS ===
window.sendWhatsAppNotification = sendWhatsAppNotification;
