const heroImage =
document.querySelector(".hero-right img");

document.addEventListener("mousemove",(e)=>{

    let x =
    (e.clientX / window.innerWidth - 0.5) * 20;

    let y =
    (e.clientY / window.innerHeight - 0.5) * 20;

    heroImage.style.transform =
    `translate(${x}px, ${y}px) scale(1.05)`;

});

const cards =
document.querySelectorAll('.discipline-card');

const observer =
new IntersectionObserver((entries)=>{

    entries.forEach((entry)=>{

        if(entry.isIntersecting){

            entry.target.classList.add('show');

        }

    });

},{
    threshold:0.1
});

cards.forEach((card)=>{

    observer.observe(card);

});

const disciplineCards =
document.querySelectorAll('.discipline-card');

disciplineCards.forEach((card)=>{

    card.addEventListener('mousemove',(e)=>{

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

    card.addEventListener('mouseleave',()=>{

        card.style.transform = '';

    });

});

const button =
document.querySelector('button');

button.addEventListener('mouseenter',()=>{

    button.innerText =
    '🥊 Buscar Gimnasios';

});

button.addEventListener('mouseleave',()=>{

    button.innerText =
    'Buscar Gimnasios';

});

const gimnasios = [

{
    nombre:"MuayFit Barcelona",
    ciudad:"Barcelona",
    disciplina:"Muay Thai",
    horario:"Tarde"
},

{
    nombre:"Fight Club BCN",
    ciudad:"Barcelona",
    disciplina:"MMA",
    horario:"Noche"
},

{
    nombre:"BJJ Academy",
    ciudad:"Barcelona",
    disciplina:"BJJ",
    horario:"Tarde"
}

];