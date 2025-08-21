// se declaran todas las variables y const

let carrito = [];

const catalogoDiv = document.getElementById('catalogo-autos');
const carritoModal = document.getElementById('carrito-modal');
const carritoItemsContainer = document.getElementById('carrito-items-container');
const cartCounter = document.getElementById('cart-counter');
const carritoTotalPrecio = document.getElementById('carrito-total-precio');
const btnVerCarrito = document.getElementById('ver-carrito');
const btnCerrarModal = document.getElementById('cerrar-modal');
const btnVaciarCarrito = document.getElementById('vaciar-carrito');
const btnFinalizarCompra = document.getElementById('finalizar-compra');
const nombreModal = document.getElementById('nombre-modal');
const nombreInput = document.getElementById('nombre-input');
const btnGuardarNombre = document.getElementById('guardar-nombre');
const mensajeBienvenida = document.getElementById('mensaje-bienvenida');
const cardAutoTemplate = document.getElementById('card-auto-template');
const carritoItemTemplate = document.getElementById('carrito-item-template');

// se ejecuta

cargarCatalogo();
gestionarSesionUsuario();
cargarCarritoDesdeStorage();
renderizarCarrito();

// definicion de funciones

async function cargarCatalogo() {
    try {
        const response = await fetch('https://68a640f4639c6a54e99e5451.mockapi.io/autos'); 
        if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
        const autos = await response.json();
        renderizarCatalogo(autos);
    } catch (error) {
        Swal.fire({
            icon: 'error',
            title: 'Error de carga',
            text: 'No se pudo conectar al servidor para cargar los productos. intetná recargar la página.',
        });
    }
}

function renderizarCatalogo(autos) {
    catalogoDiv.innerHTML = '';
    autos.forEach(auto => {
        const cardClone = cardAutoTemplate.content.cloneNode(true);
        cardClone.querySelector('.card-auto-img').src = auto.imagen;
        cardClone.querySelector('.card-auto-img').alt = `Foto de ${auto.modelo}`;
        cardClone.querySelector('.card-auto-modelo').textContent = auto.modelo;
        cardClone.querySelector('.card-auto-precio').textContent = `$${auto.precio.toLocaleString()}`;
        const boton = cardClone.querySelector('.btn-agregar');
        boton.dataset.id = auto.id;
        boton.dataset.modelo = auto.modelo;
        boton.dataset.precio = auto.precio;
        catalogoDiv.appendChild(cardClone);
    });
}

function agregarAlCarrito(auto) {
    carrito.push(auto);
    renderizarCarrito();
    guardarCarritoEnStorage();
    Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: `¡${auto.modelo} agregado!`,
        showConfirmButton: false,
        timer: 1500,
    });
}

function vaciarCarrito() {
    if (carrito.length === 0) {
        Swal.fire({
            toast: true,
            position: 'top-end',
            text: 'El carrito ya está vacío.',
            showConfirmButton: false,
            timer: 2000
        });
        return;
    }

    Swal.fire({
        title: 'Estás seguro?',
        text: "Se quitarán todos los productos del carrito.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Si, vaciar!',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            cerrarModalCarrito();
            Swal.fire(
                '¡Carrito Vaciado!',
                'Se han eliminado todos los productos.',
                'success'
            );

            carrito = [];
            renderizarCarrito();
            guardarCarritoEnStorage();
        }
    });
}


function finalizarCompra() {
    if (carrito.length === 0) {
        Swal.fire({
            icon: 'info',
            title: 'Tu carrito está vacío',
            text: 'Agregá algún auto para poder comprar.',
        });
        return;
    }

    const cantidadComprada = carrito.length;
    const precioFinal = carrito.reduce((acc, auto) => acc + auto.precio, 0);
    const textoCantidad = cantidadComprada === 1 ? '1 auto' : `${cantidadComprada} autos`;

    cerrarModalCarrito();

    Swal.fire({
        icon: 'success',
        title: 'Gracias por tu compra!',
        html: `Compraste <b>${textoCantidad}</b> por un total de <b>$${precioFinal.toLocaleString()}</b>.`,
        confirmButtonText: 'Muchas Gracias!'
    });

    carrito = [];
    renderizarCarrito();
    guardarCarritoEnStorage();
}

function gestionarSesionUsuario() {
    const nombreGuardado = localStorage.getItem('nombreUsuario');
    if (nombreGuardado) mostrarBienvenida(nombreGuardado);
    else nombreModal.classList.add('activo');
}

function mostrarBienvenida(nombre) {
    mensajeBienvenida.innerHTML = `<span>Hola, ${nombre}</span> <button id="cambiar-usuario" class="btn-cambiar-usuario">Cambiar</button>`;
    document.getElementById('cambiar-usuario').addEventListener('click', () => {
        localStorage.removeItem('nombreUsuario');
        location.reload();
    });
}

function renderizarCarrito() {
    carritoItemsContainer.innerHTML = '';
    if (carrito.length === 0) {
        carritoItemsContainer.innerHTML = '<p>Tu carrito está vacío.</p>';
    } else {
        carrito.forEach((auto, index) => {
            const itemClone = carritoItemTemplate.content.cloneNode(true);
            itemClone.querySelector('.carrito-item-nombre').textContent = auto.modelo;
            itemClone.querySelector('.carrito-item-precio').textContent = `$${auto.precio.toLocaleString()}`;
            itemClone.querySelector('.btn-eliminar-item').addEventListener('click', () => {
                carrito.splice(index, 1);
                renderizarCarrito();
                guardarCarritoEnStorage();
            });
            carritoItemsContainer.appendChild(itemClone);
        });
    }
    actualizarTotalYContador();
}

function actualizarTotalYContador() {
    const total = carrito.reduce((acc, auto) => acc + auto.precio, 0);
    carritoTotalPrecio.textContent = `$${total.toLocaleString()}`;
    cartCounter.textContent = carrito.length;
}

function guardarCarritoEnStorage() {
    localStorage.setItem('carritoDeCompras', JSON.stringify(carrito));
}

function cargarCarritoDesdeStorage() {
    const carritoGuardado = localStorage.getItem('carritoDeCompras');
    if (carritoGuardado) carrito = JSON.parse(carritoGuardado);
}

function abrirModalCarrito() {
    renderizarCarrito();
    carritoModal.classList.add('activo');
}

function cerrarModalCarrito() {
    carritoModal.classList.remove('activo');
}

catalogoDiv.addEventListener('click', e => {
    if (e.target.classList.contains('btn-agregar')) {
        const boton = e.target;
        agregarAlCarrito({
            id: boton.dataset.id,
            modelo: boton.dataset.modelo,
            precio: parseInt(boton.dataset.precio)
        });
    }
});
btnGuardarNombre.addEventListener('click', () => {
    const nombreIngresado = nombreInput.value.trim();
    if (nombreIngresado) {
        localStorage.setItem('nombreUsuario', nombreIngresado);
        mostrarBienvenida(nombreIngresado);
        nombreModal.classList.remove('activo');
    } else {
        nombreInput.placeholder = 'Por favor, ingresa tu nombre';
    }
});
btnVerCarrito.addEventListener('click', abrirModalCarrito);
btnCerrarModal.addEventListener('click', cerrarModalCarrito);
btnVaciarCarrito.addEventListener('click', vaciarCarrito);
btnFinalizarCompra.addEventListener('click', finalizarCompra);
carritoModal.addEventListener('click', e => {
    if (e.target === carritoModal) cerrarModalCarrito();
});