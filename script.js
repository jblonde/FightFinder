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

form.addEventListener("submit",(e)=>{

    const password =
    document.getElementById("password").value;

    const confirmPassword =
    document.getElementById("confirmPassword").value;

    const mensaje =
    document.getElementById("passwordMessage");

    const regex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

    if(!regex.test(password)){

        e.preventDefault();

        mensaje.className =
        "password-error";

        mensaje.innerHTML = `
        ❌ La contraseña debe tener al menos:
        <br>
        • 8 caracteres
        <br>
        • 1 mayúscula
        <br>
        • 1 minúscula
        <br>
        • 1 número
        `;

        return;
    }

    if(password !== confirmPassword){

        e.preventDefault();

        mensaje.className =
        "password-error";

        mensaje.innerHTML =
        "❌ Las contraseñas no coinciden.";

        return;
    }

    mensaje.className =
    "password-success";

    mensaje.innerHTML =
    "✅ Contraseña válida.";

});