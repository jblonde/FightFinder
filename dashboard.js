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