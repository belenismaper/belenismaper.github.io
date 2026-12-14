
/**
 * ISMAPER STATS
 * Estadísticas de visitas de Belén Ismaper
 */

(() => {

    // ==========================================
    // 1. CONFIGURACIÓN
    // ==========================================

    const API_URL = "https://script.google.com/macros/s/AKfycbwdsGu9slorqt3kmcKWRKq3-5jpy9QMpuDqhgPxkUQWZVbfVDEj4SizjZjC6AiFCoN8YQ/exec";

    const SECCIONES = [
        "inicio",
        "el-belen",
        "desafio",
        "galeria",
        "ismaper",
        "visitanos"
    ];

    const INTERVALO_ENVIO = 30000;


    // ==========================================
    // 2. IDENTIFICACIÓN DE LA VISITA
    // ==========================================

    function generarIdSesion() {

        const bytes = new Uint8Array(6);

        crypto.getRandomValues(bytes);

        const aleatorio = Array.from(bytes)
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("")
            .toUpperCase();

        return `SES-${aleatorio}`;

    }

    const sessionId = generarIdSesion();
    const entryTime = new Date().toISOString();


    // ==========================================
    // 3. DETECTAR DISPOSITIVO
    // ==========================================

    function detectarDispositivo() {

        const ua = navigator.userAgent;
        const esMacConPantallaTactil =
            navigator.platform === "MacIntel" &&
            navigator.maxTouchPoints > 1;

        if (
            /iPad|Tablet|PlayBook|Silk/i.test(ua) ||
            esMacConPantallaTactil ||
            (/Android/i.test(ua) && !/Mobile/i.test(ua))
        ) {
            return "Tableta";
        }

        if (/Mobi|iPhone|iPod|Android.*Mobile/i.test(ua)) {
            return "Móvil";
        }

        return "Ordenador";

    }


    // ==========================================
    // 4. DETECTAR NAVEGADOR
    // ==========================================

    function detectarNavegador() {

        const ua = navigator.userAgent;

        if (/Edg\//i.test(ua)) return "Edge";
        if (/OPR\/|Opera/i.test(ua)) return "Opera";
        if (/SamsungBrowser/i.test(ua)) return "Samsung Internet";
        if (/Firefox\//i.test(ua)) return "Firefox";
        if (/CriOS/i.test(ua)) return "Chrome";
        if (/FxiOS/i.test(ua)) return "Firefox";
        if (/Chrome\//i.test(ua)) return "Chrome";
        if (/Safari\//i.test(ua)) return "Safari";

        return "Otro";

    }


    // ==========================================
    // X. DETECTAR SISTEMA OPERATIVO
    // ==========================================

    function detectarSistemaOperativo() {
        const ua = navigator.userAgent;
        const platform = navigator.userAgentData?.platform || navigator.platform || "";

        // iPadOS puede identificarse como MacIntel
        if (
            (platform === "MacIntel" && navigator.maxTouchPoints > 1) ||
            /iPad/i.test(ua) ||
            platform === "iPad"
        ) {
            return "iPadOS";
        }

        if (/Windows/i.test(platform) || /Windows/i.test(ua)) {
            return "Windows";
        }

        if (/Android/i.test(ua)) {
            return "Android";
        }

        // iPhone y iPod antes de macOS
        if (/iPhone|iPod/i.test(platform) || /iPhone|iPod/i.test(ua)) {
            return "iOS";
        }

        if (/macOS|MacIntel|MacPPC|Macintosh/i.test(platform) ||
            /Macintosh|Mac OS X/i.test(ua)) {
            return "macOS";
        }

        if (/CrOS/i.test(ua) || /Chrome OS/i.test(platform)) {
            return "ChromeOS";
        }

        if (/Linux/i.test(platform) || /Linux/i.test(ua)) {
            return "Linux";
        }

        return "Desconocido";
    }


    // ==========================================
    // 5. ENVÍO DE DATOS A GOOGLE APPS SCRIPT
    // ==========================================

    function enviarDatos(datos, usarBeacon = false) {

        const contenido = JSON.stringify(datos);

        if (usarBeacon && navigator.sendBeacon) {

            const cuerpo = new Blob(
                [contenido],
                { type: "text/plain;charset=UTF-8" }
            );

            if (navigator.sendBeacon(API_URL, cuerpo)) {
                return;
            }

        }

        fetch(API_URL, {
            method: "POST",
            mode: "no-cors",
            credentials: "omit",
            headers: {
                "Content-Type": "text/plain;charset=UTF-8"
            },
            body: contenido,
            keepalive: usarBeacon
        }).catch(() => {
            // Los errores de red no deben afectar a la navegación.
        });

    }


    // ==========================================
    // 6. REGISTRAR INICIO
    // ==========================================

    enviarDatos({
        action: "start",
        sessionId: sessionId,
        entryTime: entryTime,
        device: detectarDispositivo(),
        browser: detectarNavegador(),
        os: detectarSistemaOperativo()
    });


    // ==========================================
    // 7. CONTROL DEL TIEMPO POR SECCIÓN
    // ==========================================

    const tiempos = {};

    const ultimosEnvios = {};

    let seccionActiva = null;
    let inicioIntervalo = null;
    let sesionFinalizada = false;

    SECCIONES.forEach(seccion => {
        tiempos[seccion] = 0;
        ultimosEnvios[seccion] = 0;
    });


    function enviarTiempoSeccion(seccion, usarBeacon = false) {

        if (!seccion) return;

        const segundos = Math.floor(tiempos[seccion]);

        if (segundos <= ultimosEnvios[seccion]) return;

        ultimosEnvios[seccion] = segundos;

        enviarDatos({
            action: "section",
            sessionId: sessionId,
            section: seccion,
            seconds: segundos
        }, usarBeacon);

    }


    function cerrarIntervalo(usarBeacon = false) {

        if (!seccionActiva || inicioIntervalo === null) return;

        const ahora = performance.now();

        const segundos = (ahora - inicioIntervalo) / 1000;

        tiempos[seccionActiva] += segundos;

        enviarTiempoSeccion(seccionActiva, usarBeacon);

        inicioIntervalo = null;

    }


    function cambiarSeccion(nuevaSeccion) {

        if (nuevaSeccion === seccionActiva) return;

        cerrarIntervalo();

        seccionActiva = nuevaSeccion;

        inicioIntervalo = nuevaSeccion ? performance.now() : null;

    }


    // ==========================================
    // 8. DETECTAR LA SECCIÓN VISIBLE
    // ==========================================

    const elementos = SECCIONES
        .map(id => document.getElementById(id))
        .filter(elemento => elemento !== null);

    const intersecciones = new Map();

    function seleccionarSeccionActiva() {

        if (document.visibilityState !== "visible") return;

        let mejorSeccion = null;
        let mayorArea = 0;

        intersecciones.forEach((area, id) => {

            if (area > mayorArea) {
                mayorArea = area;
                mejorSeccion = id;
            }

        });

        cambiarSeccion(mejorSeccion);

    }


    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver(registros => {

            registros.forEach(registro => {

                const id = registro.target.id;

                const area = registro.isIntersecting
                    ? registro.intersectionRect.width *
                    registro.intersectionRect.height
                    : 0;

                intersecciones.set(id, area);

            });

            seleccionarSeccionActiva();

        }, {
            threshold: [0, 0.1, 0.25, 0.5, 0.75, 1]
        });

        elementos.forEach(elemento => observer.observe(elemento));

    }


    // ==========================================
    // 9. ACTUALIZACIÓN PERIÓDICA
    // ==========================================

    setInterval(() => {

        if (document.visibilityState !== "visible") return;

        cerrarIntervalo();

        if (seccionActiva) {
            inicioIntervalo = performance.now();
        }

    }, INTERVALO_ENVIO);


    // ==========================================
    // 10. CONTROL DE VISIBILIDAD
    // ==========================================

    document.addEventListener("visibilitychange", () => {

        if (document.visibilityState === "hidden") {

            cerrarIntervalo(true);
            seccionActiva = null;

        } else {

            seleccionarSeccionActiva();

        }

    });


    // ==========================================
    // 11. FINALIZAR SESIÓN
    // ==========================================

    function finalizarSesion() {

        if (sesionFinalizada) return;

        sesionFinalizada = true;

        cerrarIntervalo(true);

        enviarDatos({
            action: "end",
            sessionId: sessionId,
            endTime: new Date().toISOString()
        }, true);

    }


    window.addEventListener("pagehide", event => {

        if (event.persisted) {

            cerrarIntervalo(true);
            seccionActiva = null;

        } else {

            finalizarSesion();

        }

    });


    window.addEventListener("pageshow", event => {

        if (event.persisted) {
            seleccionarSeccionActiva();
        }

    });

})();
