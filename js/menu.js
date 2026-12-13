
const menuToggle = document.getElementById("menu-toggle");
const mobileMenu = document.getElementById("mobile-menu");

menuToggle.addEventListener("click", () => {

    const isOpen = mobileMenu.classList.toggle("is-open");

    menuToggle.classList.toggle("is-open", isOpen);

    menuToggle.setAttribute("aria-expanded", isOpen);

    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"
    );

});

// Cerrar el menú al seleccionar un apartado

mobileMenu.querySelectorAll("a").forEach((link) => {

    link.addEventListener("click", () => {

        mobileMenu.classList.remove("is-open");
        menuToggle.classList.remove("is-open");

        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Abrir menú de navegación");

    });

});

// Cerrar el menú pulsando Escape

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {

        mobileMenu.classList.remove("is-open");
        menuToggle.classList.remove("is-open");

        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Abrir menú de navegación");

    }

});
