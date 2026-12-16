/* ==========================================
   FIGHTFINDER - MAPA GEOAPIFY
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // Comprobar que existe el contenedor
    const contenedorMapa =
        document.getElementById("mapaGym");

    if (!contenedorMapa) {
        console.error("No existe el contenedor mapaGym.");
        return;
    }

    // Comprobar que Leaflet está cargado
    if (typeof L === "undefined") {
        console.error("Leaflet no está disponible.");
        return;
    }

    if (GEOAPIFY_KEY === "TU_API") {
        console.error("Debes configurar la API Key de Geoapify.");
        return;
    }

    // Coordenadas iniciales de Barcelona
    const posicionInicial = [41.3874, 2.1686];

    // Crear mapa
    const mapaGym = L.map(contenedorMapa, {
        zoomControl: true
    }).setView(posicionInicial, 13);

    // Cargar cartografía de Geoapify
    const capaMapa = L.tileLayer(
        "https://maps.geoapify.com/v1/tile/osm-carto/{z}/{x}/{y}.png?apiKey={apiKey}",
        {
            apiKey: GEOAPIFY_KEY,
            maxZoom: 19,
            attribution:
                '&copy; OpenStreetMap contributors | &copy; Geoapify'
        }
    );

    capaMapa.addTo(mapaGym);

    // Marcador inicial
    const marcadorGym = L.marker(posicionInicial, {
        draggable: true
    }).addTo(mapaGym);

    marcadorGym.bindPopup(
        "📍 Ubicación de tu gimnasio"
    );

    // Detectar errores al cargar las imágenes del mapa
    capaMapa.on("tileerror", (error) => {
        console.error(
            "Error al cargar cartografía de Geoapify:",
            error
        );
    });

    // Corregir el tamaño cuando se abre Ubicación
    const enlaceUbicacion = document.querySelector(
        '[data-section="ubicacion"]'
    );

    if (enlaceUbicacion) {

        enlaceUbicacion.addEventListener("click", () => {

            setTimeout(() => {
                mapaGym.invalidateSize();
            }, 200);

        });

    }

    // Si la página se abre directamente en Ubicación
    if (contenedorMapa.offsetWidth > 0) {
        mapaGym.invalidateSize();
    }

    console.log("✅ Mapa Geoapify inicializado correctamente.");

});