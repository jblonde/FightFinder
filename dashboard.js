/* ==================================
   FIGHTFINDER - GESTIÓN DE CLASES
================================== */

const botonNuevaClase = document.getElementById("nuevaClase");
const formulario = document.getElementById("formClase");

const disciplinaSelect = document.getElementById("disciplinaClase");
const diaSelect = document.getElementById("diaClase");

const horaInicioSelect = document.getElementById("horaInicio");
const horaFinSelect = document.getElementById("horaFin");

const listaClases = document.getElementById("listaClases");
const mensajeClase = document.getElementById("mensajeClase");

const clases = JSON.parse(
    localStorage.getItem("fightfinder_clases") || "[]"
);


/* ==================================
   MOSTRAR FORMULARIO
================================== */

botonNuevaClase.addEventListener("click", () => {

    formulario.hidden = !formulario.hidden;

    if (!formulario.hidden) {
        disciplinaSelect.focus();
    }

});


/* ==================================
   GENERAR HORARIOS
================================== */

for (let hora = 6; hora <= 23; hora++) {

    for (let minuto of ["00", "30"]) {

        const horario =
            `${String(hora).padStart(2, "0")}:${minuto}`;

        horaInicioSelect.add(
            new Option(horario, horario)
        );

        horaFinSelect.add(
            new Option(horario, horario)
        );

    }

}

// Permitir finalizar a medianoche
horaFinSelect.add(new Option("00:00 (medianoche)", "24:00"));

// Valores iniciales
horaInicioSelect.value = "18:00";
horaFinSelect.value = "19:30";


/* ==================================
   AÑADIR CLASE
================================== */

formulario.addEventListener("submit", (e) => {

    e.preventDefault();

    const disciplina = disciplinaSelect.value;
    const dia = diaSelect.value;
    const inicio = horaInicioSelect.value;
    const fin = horaFinSelect.value;

    mensajeClase.style.color = "#ff4d4d";

    // Validar horario
    if (inicio >= fin) {

        mensajeClase.textContent =
            "❌ La hora de finalización debe ser posterior a la de inicio.";

        return;
    }

    // Evitar clases solapadas el mismo día
    const solapamiento = clases.some(clase =>

        clase.dia === dia &&
        inicio < clase.fin &&
        fin > clase.inicio

    );

    if (solapamiento) {

        mensajeClase.textContent =
            "❌ Ya tienes una clase registrada en esa franja horaria.";

        return;
    }

    // Guardar clase en memoria
// Guardar clase
clases.push({
    disciplina,
    dia,
    inicio,
    fin
});

// Guardar en localStorage
localStorage.setItem(
    "fightfinder_clases",
    JSON.stringify(clases)
);

    mensajeClase.style.color = "#6cff6c";

    mensajeClase.textContent =
        `✅ ${disciplina} añadida correctamente: ${dia}, ${inicio} - ${fin}`;

    mostrarClases();

});


/* ==================================
   MOSTRAR CLASES
================================== */

function mostrarClases() {

    listaClases.innerHTML = "";

    if (clases.length === 0) {

        const vacio = document.createElement("p");
        vacio.textContent = "Todavía no tienes clases registradas.";

        listaClases.appendChild(vacio);

        return;
    }

    clases.forEach((clase, index) => {

        const tarjeta = document.createElement("div");
        tarjeta.className = "clase-item";

        const informacion = document.createElement("div");

        const titulo = document.createElement("strong");
        titulo.textContent = `🥊 ${clase.disciplina}`;

        const detalle = document.createElement("p");
        detalle.textContent =
            `📅 ${clase.dia} | 🕒 ${clase.inicio} - ${clase.fin === "24:00" ? "00:00" : clase.fin}`;

        informacion.append(titulo, detalle);

        const eliminar = document.createElement("button");

        eliminar.type = "button";
        eliminar.className = "eliminar-clase";
        eliminar.textContent = "Eliminar";

eliminar.addEventListener("click", () => {

    // Eliminar del array
    clases.splice(index, 1);

    // Actualizar localStorage
    localStorage.setItem(
        "fightfinder_clases",
        JSON.stringify(clases)
    );

    // Actualizar pantalla
    mostrarClases();

    mensajeClase.textContent = "";

});

        tarjeta.append(informacion, eliminar);

        listaClases.appendChild(tarjeta);

    });

}

// Mostrar estado inicial
mostrarClases();

/* ==================================
   INFORMACIÓN DEL GIMNASIO
   GUARDADO EN LOCALSTORAGE
================================== */

// Obtener formulario
const formInformacion =
    document.getElementById("formInformacion");

// Obtener mensaje de confirmación
const mensajeInformacion =
    document.getElementById("mensajeInformacion");

// Campos del formulario
const camposGym = [
    "nombreGym",
    "emailGym",
    "telefonoGym",
    "webGym",
    "direccionGym",
    "ciudadGym",
    "codigoPostalGym",
    "descripcionGym"
];


/* ==================================
   RECUPERAR INFORMACIÓN GUARDADA
================================== */

const informacionGuardada =
    localStorage.getItem("fightfinder_informacion");

if (informacionGuardada) {

    try {

        const datos = JSON.parse(informacionGuardada);

        camposGym.forEach(campo => {

            const elemento =
                document.getElementById(campo);

            if (elemento && typeof datos[campo] === "string") {

                elemento.value = datos[campo];

            }

        });

    } catch (error) {

        console.error(
            "Error al recuperar la información del gimnasio:",
            error
        );

    }

}


/* ==================================
   GUARDAR INFORMACIÓN
================================== */

formInformacion.addEventListener("submit", (e) => {

    e.preventDefault();

    // Comprobar validación del formulario
    if (!formInformacion.reportValidity()) {
        return;
    }

    const datosGym = {};

    // Recoger valores de todos los campos
    camposGym.forEach(campo => {

        const elemento =
            document.getElementById(campo);

        datosGym[campo] = elemento.value.trim();

    });

    try {

        // Guardar información
        localStorage.setItem(
            "fightfinder_informacion",
            JSON.stringify(datosGym)
        );

        // Mostrar confirmación
        mensajeInformacion.style.color = "#6cff6c";

        mensajeInformacion.textContent =
            "✅ Información del gimnasio guardada correctamente.";

    } catch (error) {

        mensajeInformacion.style.color = "#ff4d4d";

        mensajeInformacion.textContent =
            "❌ No se ha podido guardar la información.";

        console.error(error);

    }

});

/* ==================================
   NAVEGACIÓN DEL DASHBOARD
================================== */

const enlacesDashboard =
    document.querySelectorAll(".sidebar-link[data-section]");

const seccionesDashboard =
    document.querySelectorAll(".dashboard-section");

function mostrarSeccion(idSeccion) {

    // Ocultar todas las secciones
    seccionesDashboard.forEach(seccion => {

        seccion.classList.remove("section-active");

    });

    // Buscar la sección seleccionada
    const seccionActiva =
        document.getElementById(idSeccion);

    if (!seccionActiva) {
        return;
    }

    // Mostrar sección
    seccionActiva.classList.add("section-active");

    // Actualizar menú lateral
    enlacesDashboard.forEach(enlace => {

        const activo =
            enlace.dataset.section === idSeccion;

        enlace.parentElement.classList.toggle(
            "active",
            activo
        );

        if (activo) {
            enlace.setAttribute("aria-current", "page");
        } else {
            enlace.removeAttribute("aria-current");
        }

    });

}

// Detectar clics en el menú
enlacesDashboard.forEach(enlace => {

    enlace.addEventListener("click", (e) => {

        e.preventDefault();

        const idSeccion = enlace.dataset.section;

        mostrarSeccion(idSeccion);

    });

});

// Mostrar Información al abrir el dashboard
mostrarSeccion("informacion");

/* ==================================
   MAPA INTERACTIVO DEL GIMNASIO
================================== */

const mapaGym = L.map("mapaGym").setView(
    [41.3874, 2.1686],
    13
);

// Cargar mapa
L.tileLayer(
    "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    {
        maxZoom: 19,
        subdomains: "abcd",
        attribution:
            '&copy; OpenStreetMap contributors &copy; CARTO'
    }
).addTo(mapaGym);

// Marcador inicial en Barcelona
const marcadorGym = L.marker(
    [41.3874, 2.1686],
    {
        draggable: true
    }
).addTo(mapaGym);

// Corregir dimensiones cuando se muestra la sección
const enlaceUbicacion = document.querySelector(
    '[data-section="ubicacion"]'
);

if (enlaceUbicacion) {

    enlaceUbicacion.addEventListener("click", () => {

        setTimeout(() => {
            mapaGym.invalidateSize();
        }, 100);

    });

}

/* ==================================
   GALERÍA DEL GIMNASIO
================================== */

const inputGaleria =
    document.getElementById("imagenesGym");

const galeriaPreview =
    document.getElementById("galeriaPreview");

const mensajeGaleria =
    document.getElementById("mensajeGaleria");

const MAX_IMAGEN = 5 * 1024 * 1024;

const tiposPermitidos = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const imagenesGaleria = [];


/* ==================================
   SELECCIONAR FOTOGRAFÍAS
================================== */

inputGaleria.addEventListener("change", (e) => {

    const archivos = Array.from(e.target.files);

    let agregadas = 0;
    let rechazadas = 0;

    archivos.forEach(archivo => {

        if (
            !tiposPermitidos.includes(archivo.type) ||
            archivo.size > MAX_IMAGEN
        ) {

            rechazadas++;
            return;

        }

        const url = URL.createObjectURL(archivo);

        imagenesGaleria.push({
            archivo,
            url
        });

        agregadas++;

    });

    mostrarGaleria();

    mensajeGaleria.textContent =
        `${agregadas} fotografía(s) añadida(s) a la vista previa.` +
        (rechazadas
            ? ` ${rechazadas} rechazada(s) por formato o tamaño.`
            : "");

    // Permitir seleccionar otra vez el mismo archivo
    inputGaleria.value = "";

});


/* ==================================
   MOSTRAR FOTOGRAFÍAS
================================== */

/* ==================================
   MOSTRAR Y ELIMINAR FOTOGRAFÍAS
================================== */

function mostrarGaleria() {

    galeriaPreview.innerHTML = "";

    imagenesGaleria.forEach((imagen, index) => {

        // Crear tarjeta
        const tarjeta = document.createElement("div");
        tarjeta.className = "galeria-item";

        // Crear imagen
        const foto = document.createElement("img");

        foto.src = imagen.url;
        foto.alt = imagen.archivo.name;

        // Crear botón eliminar
        const botonEliminar = document.createElement("button");

        botonEliminar.type = "button";
        botonEliminar.className = "eliminar-foto";
        botonEliminar.textContent = "✕";
        botonEliminar.setAttribute(
            "aria-label",
            `Eliminar fotografía ${imagen.archivo.name}`
        );

        // Evento eliminar
        botonEliminar.addEventListener("click", () => {

            // Liberar memoria de la imagen
            URL.revokeObjectURL(imagen.url);

            // Eliminar fotografía del array
            imagenesGaleria.splice(index, 1);

            // Actualizar galería
            mostrarGaleria();

            // Mensaje de confirmación
            mensajeGaleria.textContent =
                "✅ Fotografía eliminada correctamente.";

        });

        // Añadir elementos a la tarjeta
        tarjeta.appendChild(foto);
        tarjeta.appendChild(botonEliminar);

        // Añadir tarjeta a la galería
        galeriaPreview.appendChild(tarjeta);

    });

}
