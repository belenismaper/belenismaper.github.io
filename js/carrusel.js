
// ==========================================
// GALERÍA - CARRUSEL COVERFLOW
// ==========================================

// 1. Rutas de las 13 fotografías

const galleryImages = Array.from({ length: 13 }, (_, i) =>
    `img/carrusel/${String(i + 1).padStart(2, "0")}.jpeg`
);


// 2. Inicialización de la galería

document.addEventListener("DOMContentLoaded", () => {

    const carousel = document.getElementById("gallery-carousel");
    const track = carousel?.querySelector(".gallery-track");
    const indicators = document.getElementById("gallery-indicators");

    const lightbox = document.getElementById("gallery-lightbox");
    const lightboxImage = document.getElementById("gallery-lightbox-image");
    const closeButton = lightbox?.querySelector(".gallery-lightbox-close");

    if (!carousel || !track || !indicators || !lightbox || !lightboxImage) {
        console.error("No se han encontrado todos los elementos de la galería.");
        return;
    }

    const totalImages = galleryImages.length;

    let currentIndex = 0;
    let autoplay = null;
    let autoplayActive = true;
    let pointerStartX = 0;
    let pointerEndX = 0;
    let dragging = false;
    let lightboxStartX = 0;


    // 3. Precarga de todas las fotografías

    galleryImages.forEach(src => {
        const image = new Image();
        image.src = src;
    });


    // 4. Generación automática de las imágenes

    galleryImages.forEach((src, index) => {

        const slide = document.createElement("button");

        slide.className = "gallery-slide";
        slide.type = "button";
        slide.dataset.index = index;
        slide.setAttribute("aria-label", `Ampliar fotografía ${index + 1}`);

        const image = document.createElement("img");

        image.src = src;
        image.alt = `Fotografía ${index + 1} del Belén`;
        image.loading = "eager";
        image.draggable = false;

        slide.appendChild(image);
        track.appendChild(slide);


        // Indicadores

        const indicator = document.createElement("button");

        indicator.className = "gallery-indicator";
        indicator.type = "button";
        indicator.dataset.index = index;
        indicator.setAttribute("aria-label", `Ir a la fotografía ${index + 1}`);

        indicators.appendChild(indicator);

    });


    const slides = Array.from(track.querySelectorAll(".gallery-slide"));
    const dots = Array.from(indicators.querySelectorAll(".gallery-indicator"));


    // 5. Actualizar posiciones del Coverflow

    function updateCarousel() {

        const previousIndex = (currentIndex - 1 + totalImages) % totalImages;
        const nextIndex = (currentIndex + 1) % totalImages;

        slides.forEach((slide, index) => {

            slide.classList.remove("is-active", "is-prev", "is-next");

            if (index === currentIndex) {
                slide.classList.add("is-active");
            } else if (index === previousIndex) {
                slide.classList.add("is-prev");
            } else if (index === nextIndex) {
                slide.classList.add("is-next");
            }

        });


        dots.forEach((dot, index) => {

            dot.classList.toggle("is-active", index === currentIndex);
            dot.setAttribute("aria-current", index === currentIndex ? "true" : "false");

        });

    }


    // 6. Navegación circular

    function nextImage() {

        currentIndex = (currentIndex + 1) % totalImages;
        updateCarousel();

    }

    function previousImage() {

        currentIndex = (currentIndex - 1 + totalImages) % totalImages;
        updateCarousel();

    }

    function goToImage(index) {

        currentIndex = (index + totalImages) % totalImages;
        updateCarousel();

    }


    // 7. Detener el avance automático definitivamente

    function stopAutoplay() {

        if (!autoplayActive) return;

        autoplayActive = false;

        if (autoplay !== null) {
            clearInterval(autoplay);
            autoplay = null;
        }

    }


    // 8. Flechas de navegación

    carousel.querySelector(".gallery-next").addEventListener("click", () => {

        stopAutoplay();
        nextImage();

    });

    carousel.querySelector(".gallery-prev").addEventListener("click", () => {

        stopAutoplay();
        previousImage();

    });


    // 9. Pulsar una fotografía para ampliarla

function showLightboxImage(index) {

    currentIndex = (index + totalImages) % totalImages;

    lightboxImage.src = galleryImages[currentIndex];
    lightboxImage.alt = `Fotografía ${currentIndex + 1} del Belén`;

}

slides.forEach((slide, index) => {

    slide.addEventListener("click", () => {

        stopAutoplay();
        showLightboxImage(index);
        lightbox.showModal();

    });

});


// Navegación dentro del visor

lightbox.querySelector(".lightbox-prev").addEventListener("click", () => {
    showLightboxImage(currentIndex - 1);
});

lightbox.querySelector(".lightbox-next").addEventListener("click", () => {
    showLightboxImage(currentIndex + 1);
});

// Navegación con teclado en el visor

lightbox.addEventListener("keydown", event => {

    if (event.key === "ArrowRight") {
        showLightboxImage(currentIndex + 1);
    }

    if (event.key === "ArrowLeft") {
        showLightboxImage(currentIndex - 1);
    }

});

// Deslizamiento táctil dentro del visor

lightboxImage.addEventListener("pointerdown", event => {

    if (event.pointerType !== "touch") return;

    lightboxStartX = event.clientX;
    lightboxImage.setPointerCapture(event.pointerId);

});

lightboxImage.addEventListener("pointerup", event => {

    if (event.pointerType !== "touch") return;

    const difference = lightboxStartX - event.clientX;
    const minimumSwipe = 50;

    if (Math.abs(difference) < minimumSwipe) return;

    if (difference > 0) {
        showLightboxImage(currentIndex + 1);
    } else {
        showLightboxImage(currentIndex - 1);
    }

});

    // 10. Indicadores

    dots.forEach((dot, index) => {

        dot.addEventListener("click", () => {

            stopAutoplay();
            goToImage(index);

        });

    });


    // 11. Cerrar la fotografía ampliada

    closeButton?.addEventListener("click", () => {
        lightbox.close();
        updateCarousel();
    });

    lightbox.addEventListener("click", event => {

        if (event.target === lightbox) {
            lightbox.close();
            updateCarousel();
        }

    });


    // 12. Deslizamiento táctil y con ratón

    carousel.addEventListener("pointerdown", event => {

        stopAutoplay();

        pointerStartX = event.clientX;
        pointerEndX = event.clientX;
        dragging = true;

    });

    carousel.addEventListener("pointermove", event => {

        if (!dragging) return;

        pointerEndX = event.clientX;

    });

    carousel.addEventListener("pointerup", () => {

        if (!dragging) return;

        dragging = false;

        const difference = pointerStartX - pointerEndX;
        const minimumSwipe = 50;

        if (Math.abs(difference) > minimumSwipe) {

            if (difference > 0) {
                nextImage();
            } else {
                previousImage();
            }

        }

    });

    carousel.addEventListener("pointercancel", () => {
        dragging = false;
    });


    // Evitar que las fotografías se arrastren como archivos

    track.addEventListener("dragstart", event => {
        event.preventDefault();
    });


    // 13. Iniciar el carrusel

    updateCarousel();

    autoplay = setInterval(() => {

        if (autoplayActive && !lightbox.open) {
            nextImage();
        }

    }, 2000);

});
