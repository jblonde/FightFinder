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