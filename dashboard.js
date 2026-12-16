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
   AÑADIR CLASE - SUPABASE
================================== */

formulario.addEventListener("submit", async (e) => {

    e.preventDefault();

    const disciplina = disciplinaSelect.value;
    const dia = diaSelect.value;
    const inicio = horaInicioSelect.value;
    const fin = horaFinSelect.value;

    mensajeClase.style.color = "#ff4d4d";
    mensajeClase.textContent = "";

    // Validar horario
    if (inicio >= fin) {

        mensajeClase.textContent =
            "❌ La hora de finalización debe ser posterior a la de inicio.";

        return;
    }

    // Evitar clases solapadas el mismo día
    const solapamiento = clases.some(clase => {

        return (
            clase.dia === dia &&
            inicio < clase.fin &&
            fin > clase.inicio
        );

    });

    if (solapamiento) {

        mensajeClase.textContent =
            "❌ Ya tienes una clase registrada en esa franja horaria.";

        return;
    }

    // ==================================
    // GUARDAR CLASE EN SUPABASE
    // ==================================

    const botonGuardar = formulario.querySelector(
        'button[type="submit"]'
    );

    if (botonGuardar.disabled) {
        return;
    }

    botonGuardar.disabled = true;
    botonGuardar.textContent = "Guardando...";

    try {

        // Obtener gimnasio autenticado
        const gimnasio = await obtenerGimnasioActual();

        // Preparar clase
        const nuevaClase = {
            gimnasio_id: gimnasio.id,
            disciplina: disciplina,
            dia: dia,
            hora_inicio: inicio,
            hora_fin: fin
        };

        // Guardar en PostgreSQL
        const { data, error } = await supabaseClient
            .from("clases")
            .insert(nuevaClase)
            .select()
            .single();

        if (error) {
            throw error;
        }

        console.log(
            "✅ Clase guardada en Supabase:",
            data
        );

        mensajeClase.style.color = "#6cff6c";

        mensajeClase.textContent =
            `✅ ${disciplina} guardada correctamente: ${dia}, ${inicio} - ${fin}`;
        
        await mostrarClases();

        // Todavía no modificamos el array local.
        // La lectura desde Supabase será el siguiente paso.

    } catch (error) {

        console.error(
            "Error guardando clase:",
            error
        );

        mensajeClase.style.color = "#ff4d4d";

        mensajeClase.textContent =
            "❌ No se ha podido guardar la clase: " +
            error.message;

    } finally {

        botonGuardar.disabled = false;
        botonGuardar.textContent = "Guardar clase";

    }

});
/* ==================================
   MOSTRAR CLASES DESDE SUPABASE
================================== */

async function mostrarClases() {

    listaClases.innerHTML = "";

    const cargando = document.createElement("p");
    cargando.textContent = "Cargando clases...";

    listaClases.appendChild(cargando);

    try {

        // Obtener gimnasio del usuario autenticado
        const gimnasio = await obtenerGimnasioActual();

        // Consultar sus clases en Supabase
        const { data, error } = await supabaseClient
            .from("clases")
            .select("*")
            .eq("gimnasio_id", gimnasio.id)
            .order("created_at", { ascending: true });

        if (error) {
            throw error;
        }

        // Actualizar array utilizado para validar solapamientos
        clases.length = 0;

        data.forEach(clase => {

            clases.push({
                id: clase.id,
                disciplina: clase.disciplina,
                dia: clase.dia,
                inicio: clase.hora_inicio.slice(0, 5),
                fin: clase.hora_fin.slice(0, 5)
            });

        });

        listaClases.innerHTML = "";

        // Comprobar si existen clases
        if (clases.length === 0) {

            const vacio = document.createElement("p");

            vacio.textContent =
                "Todavía no tienes clases registradas.";

            listaClases.appendChild(vacio);

            return;
        }

        // Mostrar clases recuperadas
        clases.forEach(clase => {

            const tarjeta = document.createElement("div");
            tarjeta.className = "clase-item";

            const informacion = document.createElement("div");

            const titulo = document.createElement("strong");

            titulo.textContent =
                `🥊 ${clase.disciplina}`;

            const detalle = document.createElement("p");

            detalle.textContent =
                `📅 ${clase.dia} | 🕒 ${clase.inicio} - ${clase.fin}`;

            informacion.append(titulo, detalle);

            /* ==================================
   ELIMINAR CLASE DESDE SUPABASE
================================== */

const eliminar = document.createElement("button");

eliminar.type = "button";
eliminar.className = "eliminar-clase";
eliminar.textContent = "Eliminar";

eliminar.addEventListener("click", async () => {

    // Confirmar eliminación
    const confirmar = confirm(
        `¿Seguro que quieres eliminar la clase de ${clase.disciplina} del ${clase.dia}?`
    );

    if (!confirmar) {
        return;
    }

    // Evitar varios clics
    eliminar.disabled = true;
    eliminar.textContent = "Eliminando...";

    try {

        // Obtener gimnasio autenticado
        const gimnasio = await obtenerGimnasioActual();

        // Eliminar únicamente la clase seleccionada
        const { data, error } = await supabaseClient
            .from("clases")
            .delete()
            .eq("id", clase.id)
            .eq("gimnasio_id", gimnasio.id)
            .select("id");

        if (error) {
            throw error;
        }

        // Comprobar que se ha eliminado
        if (!data || data.length === 0) {
            throw new Error(
                "No se ha encontrado la clase o no tienes permiso para eliminarla."
            );
        }

        console.log(
            "✅ Clase eliminada de Supabase:",
            clase.id
        );

        // Actualizar la lista desde PostgreSQL
        await mostrarClases();

        mensajeClase.style.color = "#6cff6c";

        mensajeClase.textContent =
            "✅ Clase eliminada correctamente.";

    } catch (error) {

        console.error(
            "Error eliminando clase:",
            error
        );

        mensajeClase.style.color = "#ff4d4d";

        mensajeClase.textContent =
            "❌ No se ha podido eliminar la clase: " +
            error.message;

    } finally {

        eliminar.disabled = false;
        eliminar.textContent = "Eliminar";

    }

});

            tarjeta.append(informacion, eliminar);

            listaClases.appendChild(tarjeta);

        });

        console.log(
            `✅ ${clases.length} clases recuperadas desde Supabase`
        );

    } catch (error) {

        console.error(
            "Error recuperando clases:",
            error
        );

        listaClases.innerHTML = "";

        const mensajeError = document.createElement("p");

        mensajeError.textContent =
            "❌ No se han podido cargar las clases.";

        listaClases.appendChild(mensajeError);

    }

}


// Cargar clases al abrir el dashboard
mostrarClases();

/* ==================================
   FIGHTFINDER
   INFORMACIÓN DEL GIMNASIO - SUPABASE
================================== */

// Elementos del formulario
const formInformacion =
    document.getElementById("formInformacion");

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

// Relación entre HTML y PostgreSQL
const columnasGym = {
    nombreGym: "nombre",
    emailGym: "email",
    telefonoGym: "telefono",
    webGym: "web",
    direccionGym: "direccion",
    ciudadGym: "ciudad",
    codigoPostalGym: "codigo_postal",
    descripcionGym: "descripcion"
};


/* ==================================
   MOSTRAR MENSAJES
================================== */

function mostrarMensajeInformacion(texto, esError = false) {

    mensajeInformacion.style.color =
        esError ? "#ff4d4d" : "#6cff6c";

    mensajeInformacion.textContent = texto;

}


/* ==================================
   OBTENER USUARIO AUTENTICADO
================================== */

async function obtenerUsuarioGym() {

    const { data, error } =
        await supabaseClient.auth.getUser();

    if (error) {
        throw error;
    }

    if (!data.user) {
        throw new Error(
            "No hay ninguna sesión activa."
        );
    }

    return data.user;

}


/* ==================================
   RECUPERAR INFORMACIÓN DE SUPABASE
================================== */

async function cargarInformacionGym() {

    try {

        const usuario = await obtenerUsuarioGym();

        const { data, error } = await supabaseClient
            .from("gimnasios")
            .select("*")
            .eq("propietario_id", usuario.id)
            .maybeSingle();

        if (error) {
            throw error;
        }

        // Si todavía no existe un gimnasio
        if (!data) {

            console.log(
                "El usuario todavía no tiene gimnasio registrado."
            );

            return;
        }

        // Rellenar formulario
        camposGym.forEach(campo => {

            const elemento =
                document.getElementById(campo);

            const columna =
                columnasGym[campo];

            if (elemento) {

                elemento.value =
                    data[columna] ?? "";

            }

        });

        console.log(
            "✅ Información del gimnasio recuperada de Supabase"
        );

    } catch (error) {

        console.error(
            "Error al recuperar el gimnasio:",
            error
        );

        mostrarMensajeInformacion(
            "❌ No se ha podido recuperar la información.",
            true
        );

    }

}


/* ==================================
   GUARDAR INFORMACIÓN EN SUPABASE
================================== */

formInformacion.addEventListener("submit", async (e) => {

    e.preventDefault();

    if (!formInformacion.reportValidity()) {
        return;
    }

    const botonGuardar =
        formInformacion.querySelector(
            'button[type="submit"]'
        );

    if (botonGuardar.disabled) {
        return;
    }

    botonGuardar.disabled = true;
    botonGuardar.textContent = "Guardando...";

    mostrarMensajeInformacion("");

    try {

        // Obtener propietario
        const usuario = await obtenerUsuarioGym();

        // Preparar datos
        const datosGym = {
            propietario_id: usuario.id
        };

        camposGym.forEach(campo => {

            const elemento =
                document.getElementById(campo);

            const columna =
                columnasGym[campo];

            datosGym[columna] =
                elemento.value.trim();

        });

        // Crear o actualizar gimnasio
        const { data, error } = await supabaseClient
            .from("gimnasios")
            .upsert(datosGym, {
                onConflict: "propietario_id"
            })
            .select()
            .single();

        if (error) {
            throw error;
        }

        console.log(
            "✅ Gimnasio guardado en Supabase:",
            data.id
        );

        mostrarMensajeInformacion(
            "✅ Información del gimnasio guardada correctamente en Supabase."
        );

        // Mantener actualizado el nombre en Ajustes
        const nombreAjustes =
            document.getElementById("ajustesNombreGym");

        if (nombreAjustes) {

            nombreAjustes.textContent =
                data.nombre;

        }

    } catch (error) {

        console.error(
            "Error al guardar gimnasio:",
            error
        );

        mostrarMensajeInformacion(
            "❌ No se ha podido guardar la información: " +
            error.message,
            true
        );

    } finally {

        botonGuardar.disabled = false;

        botonGuardar.textContent =
            "💾 Guardar información";

    }

});


/* ==================================
   INICIALIZAR INFORMACIÓN
================================== */

cargarInformacionGym();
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

// const mapaGym = L.map("mapaGym").setView(
//    [41.3874, 2.1686],
//    13
//);
//
// Cargar mapa
//L.tileLayer(
//    "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
//    {
//        maxZoom: 19,
//        subdomains: "abcd",
//        attribution:
//            '&copy; OpenStreetMap contributors &copy; CARTO'
//    }
//).addTo(mapaGym);

// Marcador inicial en Barcelona
//const marcadorGym = L.marker(
//    [41.3874, 2.1686],
//    {
//        draggable: true
//    }
//).addTo(mapaGym);

// Corregir dimensiones cuando se muestra la sección
//const enlaceUbicacion = document.querySelector(
//    '[data-section="ubicacion"]'
//);

//if (enlaceUbicacion) {

//    enlaceUbicacion.addEventListener("click", () => {

//        setTimeout(() => {
//            mapaGym.invalidateSize();
//        }, 100);

//    });

//}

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
/* ==================================
   SUBIR FOTOGRAFÍAS A INDEXEDDB
================================== */

inputGaleria.addEventListener("change", async (e) => {

    const archivos = Array.from(e.target.files);

    let agregadas = 0;
    let rechazadas = 0;
    let errores = 0;

    // Limpiar el input para permitir
    // seleccionar nuevamente la misma foto
    inputGaleria.value = "";

    // Recorrer las fotografías seleccionadas
    for (const archivo of archivos) {

        // Comprobar formato y tamaño
        if (
            !tiposPermitidos.includes(archivo.type) ||
            archivo.size > MAX_IMAGEN
        ) {
            rechazadas++;
            continue;
        }

        try {

            // Guardar fotografía en IndexedDB
            // y esperar a recibir su identificador
            const idGenerado = await guardarFotoDB(archivo);

            // Crear URL para visualizar la fotografía
            const url = URL.createObjectURL(archivo);

            // Añadir fotografía con su ID
            imagenesGaleria.push({
                id: idGenerado,
                archivo: archivo,
                url: url
            });

            agregadas++;

            console.log(
                "✅ Fotografía guardada con ID:",
                idGenerado
            );

        } catch (error) {

            errores++;

            console.error(
                "❌ Error al guardar fotografía:",
                error
            );

        }

    }

    // Actualizar la galería
    mostrarGaleria();

    // Mostrar mensaje de confirmación
    if (errores > 0) {

        mensajeGaleria.style.color = "#ff4d4d";

    } else {

        mensajeGaleria.style.color = "#6cff6c";

    }

    mensajeGaleria.textContent =
        `${agregadas} fotografía(s) guardada(s) correctamente.` +
        (rechazadas > 0
            ? ` ${rechazadas} rechazada(s) por formato o tamaño.`
            : "") +
        (errores > 0
            ? ` ${errores} fotografía(s) no se pudieron guardar.`
            : "");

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
    
        const fotoPrincipal = localStorage.getItem(
    "fightfinder_foto_principal"
);

if (String(imagen.id) === fotoPrincipal) {

    tarjeta.classList.add("es-principal");

}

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

botonEliminar.addEventListener("click", async () => {

    botonEliminar.disabled = true;

    try {

        // Eliminar de IndexedDB
        if (imagen.id !== undefined) {

            await eliminarFotoDB(imagen.id);

        }

        // Liberar memoria
        URL.revokeObjectURL(imagen.url);

        // Eliminar del array
        imagenesGaleria.splice(index, 1);

        // Actualizar galería
        mostrarGaleria();

        mensajeGaleria.style.color = "#6cff6c";

        mensajeGaleria.textContent =
            "✅ Fotografía eliminada definitivamente.";

    } catch (error) {

        botonEliminar.disabled = false;

        mensajeGaleria.style.color = "#ff4d4d";

        mensajeGaleria.textContent =
            "❌ No se ha podido eliminar la fotografía.";

        console.error(error);

    }

});


        // Añadir elementos a la tarjeta
        tarjeta.appendChild(foto);
        tarjeta.appendChild(botonEliminar);
// Botón para seleccionar fotografía principal
const botonPrincipal = document.createElement("button");

botonPrincipal.type = "button";
botonPrincipal.className = "foto-principal-btn";
botonPrincipal.textContent = "⭐ Hacer principal";

botonPrincipal.addEventListener("click", () => {

    if (imagen.id === undefined) {
        mensajeGaleria.textContent =
            "Espera a que termine de guardarse la fotografía.";
        return;
    }

    establecerFotoPrincipal(imagen.id);

});

tarjeta.appendChild(botonPrincipal);

        // Añadir tarjeta a la galería
        galeriaPreview.appendChild(tarjeta);

    });

}

/* ==================================
   FIGHTFINDER - INDEXEDDB
   ALMACENAMIENTO DE FOTOGRAFÍAS
================================== */

// Configuración de la base de datos

const DB_NAME = "FightFinderDB";
const DB_VERSION = 1;
const STORE_NAME = "fotografias";

let dbGaleria = null;


/* ==================================
   ABRIR BASE DE DATOS
================================== */

function abrirBaseDatos() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open(
            DB_NAME,
            DB_VERSION
        );

        // Crear estructura si no existe
        request.onupgradeneeded = (event) => {

            const db = event.target.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {

                db.createObjectStore(
                    STORE_NAME,
                    {
                        keyPath: "id",
                        autoIncrement: true
                    }
                );

            }

        };

        // Base de datos abierta correctamente
        request.onsuccess = (event) => {

            dbGaleria = event.target.result;

            console.log(
                "✅ FightFinderDB conectada correctamente"
            );

            resolve(dbGaleria);

        };

        // Error al abrir
        request.onerror = () => {

            console.error(
                "❌ Error al abrir IndexedDB:",
                request.error
            );

            reject(request.error);

        };

        request.onblocked = () => {

            console.warn(
                "La base de datos está bloqueada por otra conexión."
            );

        };

    });

}


/* ==================================
   INICIALIZAR INDEXEDDB
================================== */
/* ==================================
   GUARDAR FOTOGRAFÍA EN INDEXEDDB
================================== */

function guardarFotoDB(archivo) {

    return new Promise((resolve, reject) => {

        if (!dbGaleria) {
            reject(new Error("La base de datos no está preparada."));
            return;
        }

        const transaction = dbGaleria.transaction(
            STORE_NAME,
            "readwrite"
        );

        const store = transaction.objectStore(STORE_NAME);

        const foto = {
            nombre: archivo.name,
            tipo: archivo.type,
            archivo: archivo,
            fecha: new Date().toISOString()
        };

        const request = store.add(foto);

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };

    });

}
/* ==================================
   RECUPERAR FOTOGRAFÍAS DE INDEXEDDB
================================== */

function recuperarFotosDB() {

    return new Promise((resolve, reject) => {

        const transaction = dbGaleria.transaction(
            STORE_NAME,
            "readonly"
        );

        const store = transaction.objectStore(STORE_NAME);

        const request = store.getAll();

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };

    });

}
/* ==================================
   ELIMINAR FOTOGRAFÍA DE INDEXEDDB
================================== */

function eliminarFotoDB(id) {

    return new Promise((resolve, reject) => {

        const transaction = dbGaleria.transaction(
            STORE_NAME,
            "readwrite"
        );

        const store = transaction.objectStore(STORE_NAME);

        store.delete(id);

        transaction.oncomplete = () => {
            resolve();
        };

        transaction.onerror = () => {
            reject(transaction.error);
        };

    });

}
/* ==================================
   INICIALIZAR Y RECUPERAR GALERÍA
================================== */

abrirBaseDatos()
    .then(async () => {

        console.log(
            "📸 Almacenamiento de fotografías preparado"
        );

        // Recuperar fotografías guardadas
        const fotosGuardadas = await recuperarFotosDB();

        // Liberar URLs temporales anteriores
        imagenesGaleria.forEach(imagen => {
            URL.revokeObjectURL(imagen.url);
        });

        // Vaciar array actual
        imagenesGaleria.length = 0;

        // Recuperar fotografías
        fotosGuardadas.forEach(foto => {

            const url = URL.createObjectURL(foto.archivo);

            imagenesGaleria.push({
                id: foto.id,
                archivo: foto.archivo,
                url: url
            });

        });

        // Mostrar fotografías recuperadas
        mostrarGaleria();

        console.log(
            `✅ ${fotosGuardadas.length} fotografía(s) recuperada(s)`
        );

    })
    .catch(error => {

        console.error(
            "Error al recuperar fotografías:",
            error
        );

    });
/* ==================================
   FOTOGRAFÍA PRINCIPAL
================================== */

function establecerFotoPrincipal(id) {

    localStorage.setItem(
        "fightfinder_foto_principal",
        String(id)
    );

    mostrarGaleria();

    mensajeGaleria.style.color = "#6cff6c";

    mensajeGaleria.textContent =
        "✅ Fotografía principal actualizada.";

}

/* ==================================
   AJUSTES FIGHTFINDER
================================== */

const ajustesNombreGym =
    document.getElementById("ajustesNombreGym");

const ajustesAnimaciones =
    document.getElementById("ajustesAnimaciones");

const ajustesNotificaciones =
    document.getElementById("ajustesNotificaciones");

const mensajeAjustes =
    document.getElementById("mensajeAjustes");


/* ==================================
   CARGAR PREFERENCIAS
================================== */

function cargarAjustes() {

    // Recuperar nombre del gimnasio
    try {

        const clases = [];

        ajustesNombreGym.textContent =
            datos.nombreGym || "Sin configurar";

    } catch (error) {

        ajustesNombreGym.textContent = "Sin configurar";

    }

    // Recuperar preferencia de animaciones
    const animacionesGuardadas =
        localStorage.getItem("fightfinder_animaciones");

    ajustesAnimaciones.checked =
        animacionesGuardadas !== "false";

    document.body.classList.toggle(
        "sin-animaciones",
        !ajustesAnimaciones.checked
    );

    // Recuperar preferencia de notificaciones
    ajustesNotificaciones.checked =
        localStorage.getItem("fightfinder_notificaciones") === "true";

}


/* ==================================
   GUARDAR ANIMACIONES
================================== */

ajustesAnimaciones.addEventListener("change", () => {

    const activadas = ajustesAnimaciones.checked;

    localStorage.setItem(
        "fightfinder_animaciones",
        String(activadas)
    );

    document.body.classList.toggle(
        "sin-animaciones",
        !activadas
    );

    mensajeAjustes.textContent =
        "✅ Preferencias de visualización guardadas.";

});


/* ==================================
   GUARDAR NOTIFICACIONES
================================== */

ajustesNotificaciones.addEventListener("change", () => {

    localStorage.setItem(
        "fightfinder_notificaciones",
        String(ajustesNotificaciones.checked)
    );

    mensajeAjustes.textContent =
        "✅ Preferencia de notificaciones guardada.";

});


/* ==================================
   ACTUALIZAR NOMBRE DEL GIMNASIO
================================== */

// Actualizar el nombre cuando se abra Ajustes
const enlaceAjustes = document.querySelector(
    '[data-section="ajustes"]'
);

enlaceAjustes.addEventListener("click", () => {

    cargarAjustes();

});

// Cargar preferencias al iniciar
cargarAjustes();

/* ==================================
   EDITAR INFORMACIÓN DESDE AJUSTES
================================== */

const editarInformacionGym =
    document.getElementById("editarInformacionGym");

editarInformacionGym.addEventListener("click", () => {

    mostrarSeccion("informacion");

});

/* ==================================
   FIGHTFINDER - IDENTIFICAR GIMNASIO
================================== */

async function obtenerGimnasioActual() {

    // Obtener usuario autenticado
    const { data: authData, error: authError } =
        await supabaseClient.auth.getUser();

    if (authError) {
        throw authError;
    }

    if (!authData.user) {
        throw new Error("No hay usuario autenticado.");
    }

    // Buscar gimnasio asociado al usuario
    const { data: gimnasio, error: gimnasioError } =
        await supabaseClient
            .from("gimnasios")
            .select("id, nombre")
            .eq("propietario_id", authData.user.id)
            .maybeSingle();

    if (gimnasioError) {
        throw gimnasioError;
    }

    if (!gimnasio) {
        throw new Error(
            "Este usuario todavía no tiene un gimnasio registrado."
        );
    }

    return gimnasio;
}


/* ==================================
   COMPROBAR CONEXIÓN
================================== */

async function comprobarConexionClases() {

    try {

        const gimnasio = await obtenerGimnasioActual();

        console.log(
            "✅ Gimnasio identificado:",
            gimnasio.nombre
        );

        console.log(
            "✅ ID del gimnasio:",
            gimnasio.id
        );

    } catch (error) {

        console.error(
            "❌ Error identificando el gimnasio:",
            error.message
        );

    }

}

comprobarConexionClases();

/* ==================================
   FIGHTFINDER - PUBLICACIÓN
================================== */

const publicarGymBtn =
    document.getElementById("publicarGym");

console.log("PUBLICACIÓN INICIALIZADA:", publicarGymBtn);


const estadoPublicacion =
    document.getElementById("estadoPublicacion");

const mensajePublicacion =
    document.getElementById("mensajePublicacion");

let gimnasioPublicado = false;


/* ==================================
   ACTUALIZAR ESTADO VISUAL
================================== */

function actualizarEstadoPublicacion(publicado) {

    gimnasioPublicado = publicado;

    estadoPublicacion.textContent = publicado
        ? "🟢 Publicado"
        : "🔴 No publicado";

    publicarGymBtn.textContent = publicado
        ? "Retirar publicación"
        : "Publicar gimnasio";

}


/* ==================================
   CARGAR ESTADO DESDE SUPABASE
================================== */

async function cargarEstadoPublicacion() {

    try {

        const gimnasio = await obtenerGimnasioActual();

        const { data, error } = await supabaseClient
            .from("gimnasios")
            .select("publicado")
            .eq("id", gimnasio.id)
            .single();

        if (error) throw error;

        actualizarEstadoPublicacion(data.publicado);

    } catch (error) {

        console.error(error);

        mensajePublicacion.textContent =
            "No se ha podido cargar el estado de publicación.";

    }

}


/* ==================================
   PUBLICAR / RETIRAR GIMNASIO
================================== */

publicarGymBtn.addEventListener("click", async () => {
   
    console.log("🚀 INICIANDO PUBLICACIÓN");

    publicarGymBtn.disabled = true;
    mensajePublicacion.textContent = "";

    try {

        const gimnasio = await obtenerGimnasioActual();

        const nuevoEstado = !gimnasioPublicado;

        // Comprobar requisitos antes de publicar
        if (nuevoEstado) {

            const { data: info, error: errorInfo } =
                await supabaseClient
                    .from("gimnasios")
                    .select("nombre, direccion, ciudad")
                    .eq("id", gimnasio.id)
                    .single();

            if (errorInfo) throw errorInfo;

            if (
                !info.nombre?.trim() ||
                !info.direccion?.trim() ||
                !info.ciudad?.trim()
            ) {
                throw new Error(
                    "Completa el nombre, la dirección y la ciudad."
                );
            }

            const { count, error: errorClases } =
                await supabaseClient
                    .from("clases")
                    .select("id", {
                        count: "exact",
                        head: true
                    })
                    .eq("gimnasio_id", gimnasio.id);

            if (errorClases) throw errorClases;

            if (!count) {
                throw new Error(
                    "Debes registrar al menos una clase antes de publicar."
                );
            }

        }

        // Actualizar publicación
        const { data, error } = await supabaseClient
            .from("gimnasios")
            .update({
                publicado: nuevoEstado
            })
            .eq("id", gimnasio.id)
            .select("publicado")
            .single();

        if (error) throw error;

        actualizarEstadoPublicacion(data.publicado);

        mensajePublicacion.style.color = "#6cff6c";

        mensajePublicacion.textContent = data.publicado
            ? "✅ Tu gimnasio ya está publicado."
            : "✅ Tu gimnasio ha dejado de estar publicado.";

    } catch (error) {

        mensajePublicacion.style.color = "#ff4d4d";

        mensajePublicacion.textContent =
            "❌ " + error.message;

        console.error(error);

    } finally {

        publicarGymBtn.disabled = false;

    }

});


/* ==================================
   INICIALIZAR PUBLICACIÓN
================================== */

cargarEstadoPublicacion();