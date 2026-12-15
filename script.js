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


/* ==========================
   DATOS DEMO
========================== */

const gimnasios = [

    {
        nombre: "MuayFit Barcelona",
        ciudad: "Barcelona",
        disciplina: "Muay Thai",
        horario: "Tarde"
    },

    {
        nombre: "Fight Club BCN",
        ciudad: "Barcelona",
        disciplina: "MMA",
        horario: "Noche"
    },

    {
        nombre: "Barcelona BJJ Academy",
        ciudad: "Barcelona",
        disciplina: "BJJ",
        horario: "Tarde"
    },

    {
        nombre: "Elite Boxing Madrid",
        ciudad: "Madrid",
        disciplina: "Boxeo",
        horario: "Mañana"
    },

    {
        nombre: "Valencia Kickboxing Center",
        ciudad: "Valencia",
        disciplina: "KickBoxing",
        horario: "Noche"
    },

    {
        nombre: "Judo Catalunya",
        ciudad: "Barcelona",
        disciplina: "Judo",
        horario: "Tarde"
    }

];


/* ==========================
   BUSCADOR
========================== */

const btn =
document.getElementById("buscarBtn");

btn.addEventListener("click", () => {

    const ciudad =
    document.getElementById("ciudad").value;

    const disciplina =
    document.getElementById("disciplina").value;

    const horario =
    document.getElementById("horario").value;

    const resultados = gimnasios.filter(gimnasio =>

        gimnasio.ciudad === ciudad &&
        gimnasio.disciplina === disciplina &&
        gimnasio.horario === horario

    );

    mostrarResultados(resultados);

});


/* ==========================
   PINTAR RESULTADOS
========================== */

function mostrarResultados(lista) {

    const contenedor =
    document.getElementById("resultados-container");

    contenedor.innerHTML = "";

    if (lista.length === 0) {

        contenedor.innerHTML = `
            <p>
                No hemos encontrado gimnasios para esa búsqueda.
            </p>
        `;

        return;
    }

    lista.forEach(gimnasio => {

        contenedor.innerHTML += `

            <div class="resultado-card">

                <h3>${gimnasio.nombre}</h3>

                <p>📍 ${gimnasio.ciudad}</p>

                <p>🥊 ${gimnasio.disciplina}</p>

                <p>🕒 ${gimnasio.horario}</p>

            </div>

        `;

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