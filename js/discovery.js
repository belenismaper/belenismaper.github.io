
const discoveryDialog = document.getElementById("discovery-dialog");

const discoveryCards = document.querySelectorAll(".discovery-card");

const discoveryYes = document.querySelector(".discovery-yes");
const discoveryNo = document.querySelector(".discovery-no");

let selectedDiscovery = null;

// Abrir la confirmación al pulsar una tarjeta
discoveryCards.forEach(card => {

    card.addEventListener("click", () => {

        selectedDiscovery = card.closest(".discovery-item");

        discoveryDialog.showModal();

    });

});

// Confirmar que queremos descubrir la imagen
discoveryYes.addEventListener("click", () => {

    if (selectedDiscovery) {

        selectedDiscovery.querySelector(".discovery-card").hidden = true;

        selectedDiscovery.querySelector(".discovery-reveal").hidden = false;

    }

    discoveryDialog.close();

    selectedDiscovery = null;

});

// Cancelar la acción
discoveryNo.addEventListener("click", () => {

    discoveryDialog.close();

    selectedDiscovery = null;

});
