/* ==========================
   ANIMACION ENTRADA CARDS
========================== */

const cards = document.querySelectorAll('.discipline-card');

const observer = new IntersectionObserver((entries) => {

    entries.forEach((entry) => {

        if (entry.isIntersecting) {

            entry.target.classList.add('show');

        }

    });

}, {
    threshold: 0.1
});

cards.forEach((card) => {

    observer.observe(card);

});


/* ==========================
   EFECTO TILT 3D
========================== */

const disciplineCards =
document.querySelectorAll('.discipline-card');

disciplineCards.forEach((card) => {

    card.addEventListener('mousemove', (e) => {

        const rect =
        card.getBoundingClientRect();

        const x =
        e.clientX - rect.left;

        const y =
        e.clientY - rect.top;

        const rotateY =
        (x / rect.width - 0.5) * 10;

        const rotateX =
        -(y / rect.height - 0.5) * 10;

        card.style.transform =
        `perspective(1000px)
        rotateX(${rotateX}deg)
        rotateY(${rotateY}deg)
        translateY(-5px)`;

    });

    card.addEventListener('mouseleave', () => {

        card.style.transform = '';

    });

});


/* ==========================
   HOVER BOTON
========================== */

const button =
document.getElementById("buscarBtn");

button.addEventListener('mouseenter', () => {

    button.innerText =
    '🥊 Buscar Gimnasios 🥊';

});

button.addEventListener('mouseleave', () => {

    button.innerText =
    'Buscar Gimnasios';

});

/* ==================================
   FIGHTFINDER - BUSCADOR SUPABASE
================================== */

const btn = document.getElementById("buscarBtn");

const contenedor = document.getElementById("resultados-container");


/* ==================================
   FRANJAS HORARIAS
================================== */

const franjasHorarias = {

    "Mañana": {
        inicio: "06:00",
        fin: "12:00"
    },

    "Tarde": {
        inicio: "12:00",
        fin: "20:00"
    },

    "Noche": {
        inicio: "20:00",
        fin: "24:00"
    }

};


/* ==================================
   NORMALIZAR TEXTOS
================================== */

function normalizarTexto(texto) {

    return String(texto || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase();

}


/* ==================================
   COMPROBAR HORARIO
================================== */

function horarioCompatible(clase, franja) {

    const horario = franjasHorarias[franja];

    if (!horario) {
        return false;
    }

    const inicioClase = clase.hora_inicio.slice(0, 5);
    const finClase = clase.hora_fin.slice(0, 5);

    // Comprobar si existe solapamiento
    return (
        inicioClase < horario.fin &&
        finClase > horario.inicio
    );

}


/* ==================================
   BUSCAR GIMNASIOS
================================== */

btn.addEventListener("click", async () => {

    const ciudad =
        document.getElementById("ciudad").value;

    const disciplina =
        document.getElementById("disciplina").value;

    const horario =
        document.getElementById("horario").value;

    // Evitar búsquedas duplicadas
    btn.disabled = true;
    btn.textContent = "Buscando gimnasios...";

    contenedor.innerHTML = "";

    const cargando = document.createElement("p");
    cargando.textContent = "🔎 Buscando gimnasios...";

    contenedor.appendChild(cargando);

    try {

        // Consultar gimnasios publicados
        const { data, error } = await supabaseClient
            .rpc("buscar_gimnasios_publicos");

        if (error) {
            throw error;
        }

        // Filtrar resultados
        const resultados = (data || []).filter(gimnasio => {

            const coincideCiudad =
                normalizarTexto(gimnasio.ciudad) ===
                normalizarTexto(ciudad);

            const coincideDisciplina =
                normalizarTexto(gimnasio.disciplina) ===
                normalizarTexto(disciplina);

            const coincideHorario =
                horarioCompatible(gimnasio, horario);

            return (
                coincideCiudad &&
                coincideDisciplina &&
                coincideHorario
            );

        });

        // Mostrar gimnasios encontrados
            mostrarResultados(resultados);

        // Desplazamiento suave hasta los resultados
                contenedor.scrollIntoView({
            behavior: "smooth",
            block: "center"
                });

    } catch (error) {

        console.error(
            "Error buscando gimnasios:",
            error
        );

        contenedor.innerHTML = "";

        const mensajeError = document.createElement("p");

        mensajeError.textContent =
            "❌ No se ha podido realizar la búsqueda. Inténtalo de nuevo.";

        contenedor.appendChild(mensajeError);
            contenedor.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

    } finally {

        btn.disabled = false;
        btn.textContent = "Buscar Gimnasios";

    }

});


/* ==================================
   MOSTRAR RESULTADOS
================================== */

function mostrarResultados(lista) {

    contenedor.innerHTML = "";

    if (lista.length === 0) {

        const mensaje = document.createElement("p");

        mensaje.textContent =
            "No hemos encontrado gimnasios para esa búsqueda.";

        contenedor.appendChild(mensaje);

        return;
    }

    lista.forEach(gimnasio => {

        // Tarjeta
        const tarjeta = document.createElement("div");
        tarjeta.className = "resultado-card";

        // Nombre
        const nombre = document.createElement("h3");
        nombre.textContent = gimnasio.nombre;

        // Ciudad
        const ciudad = document.createElement("p");
        ciudad.textContent = `📍 ${gimnasio.ciudad}`;

        // Disciplina
        const disciplina = document.createElement("p");
        disciplina.textContent = `🥊 ${gimnasio.disciplina}`;

        // Día
        const dia = document.createElement("p");
        dia.textContent = `📅 ${gimnasio.dia}`;

        // Horario real
        const horario = document.createElement("p");

        horario.textContent =
            `🕒 ${gimnasio.hora_inicio.slice(0, 5)} - ` +
            `${gimnasio.hora_fin.slice(0, 5)}`;

        tarjeta.append(
            nombre,
            ciudad,
            disciplina,
            dia,
            horario
        );

        contenedor.appendChild(tarjeta);

    });

}

/* ==========================
    CONSTRASEÑA ADVERTISMENT
========================== */

const form =
document.getElementById("registroGym");

/* ==================================
   FIGHTFINDER - REGISTRO SUPABASE
================================== */

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    // Obtener campos del formulario
    const nombre = document.getElementById("nombreRegistro").value.trim();

    const email = document.getElementById("emailRegistro").value.trim();

    const password = document.getElementById("password").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    const mensaje =
        document.getElementById("passwordMessage");

    const registroMessage =
        document.getElementById("registroMessage");

    const boton =
        document.getElementById("crearCuentaBtn");

    // Limpiar mensajes anteriores
    mensaje.textContent = "";
    registroMessage.textContent = "";

    // Validar contraseña
    const regex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

    if (!regex.test(password)) {

        mensaje.className = "password-error";

        mensaje.innerHTML = `
            ❌ La contraseña debe contener:
            <br>• Mínimo 8 caracteres
            <br>• Una mayúscula
            <br>• Una minúscula
            <br>• Un número
        `;

        return;
    }

    // Comprobar coincidencia
    if (password !== confirmPassword) {

        mensaje.className = "password-error";

        mensaje.textContent =
            "❌ Las contraseñas no coinciden.";

        return;
    }

    // Contraseña válida
    mensaje.className = "password-success";

    mensaje.textContent = "✅ Contraseña válida.";

    // Evitar envíos duplicados
    if (boton.disabled) {
        return;
    }

    boton.disabled = true;
    boton.textContent = "Creando cuenta...";

    try {

        // Registrar usuario en Supabase
        const { data, error } =
            await supabaseClient.auth.signUp({

                email: email,

                password: password,

                options: {

                    emailRedirectTo:
                        "http://127.0.0.1:5500/index.html",

                    data: {
                        nombre_gimnasio: nombre
                    }

                }

            });

        if (error) {
            throw error;
        }

        console.log(
            "Registro procesado por Supabase:",
            data.user?.id
        );

        registroMessage.style.color = "#6cff6c";

        if (data.session) {

            registroMessage.textContent =
                "✅ Cuenta creada. Ya puedes iniciar sesión.";

        } else {

            registroMessage.textContent =
                "✅ Solicitud de registro procesada. Revisa tu correo electrónico para confirmar la cuenta.";

        }

        // Limpiar únicamente las contraseñas
        document.getElementById("password").value = "";
        document.getElementById("confirmPassword").value = "";

    } catch (error) {

        console.error(
            "Error de registro:",
            error
        );

        registroMessage.style.color = "#ff4d4d";

        registroMessage.textContent =
            "❌ No se ha podido completar el registro: " +
            error.message;

    } finally {

        // Restaurar botón
        boton.disabled = false;
        boton.textContent = "Crear Cuenta";

    }

});