const backToTop = document.getElementById("back-to-top");

// Mostrar el botón al desplazarnos
window.addEventListener("scroll", () => {

    if (window.scrollY > 80) {
        backToTop.classList.add("visible");
    } else {
        backToTop.classList.remove("visible");
    }

});

// Volver al inicio de la página
backToTop.addEventListener("click", () => {

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});