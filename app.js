/**
 * LiciAlerta Landing Page - Lógica del Formulario e Integración con Google Sheets
 */

// CONFIGURACIÓN: https://script.google.com/macros/s/AKfycbwDsrI2P8QowwZ260hT2BxGu0K-WV9dD7-oD8_vlX3FTojSVBw4sQMZjaHquqBAytEhjQ/exec
// Si se deja vacío, la landing page redirigirá a WhatsApp directamente pero mostrará una advertencia en consola.
const GOOGLE_APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwDsrI2P8QowwZ260hT2BxGu0K-WV9dD7-oD8_vlX3FTojSVBw4sQMZjaHquqBAytEhjQ/exec";

// URL del Grupo de WhatsApp para redirección automática
const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/HIiS7y6Nazr7Iyu0MUtLpF?s=cl&p=a&mlu=0&ilr=0";

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("registro-form");
    const nombreInput = document.getElementById("nombre");
    const whatsappInput = document.getElementById("whatsapp");
    const submitBtn = document.getElementById("submit-btn");
    const btnSpinner = document.getElementById("btn-spinner");
    const btnText = submitBtn.querySelector(".btn-text");

    const errorNombre = document.getElementById("error-nombre");
    const errorWhatsapp = document.getElementById("error-whatsapp");

    // Limpia mensajes de error al escribir
    nombreInput.addEventListener("input", () => {
        nombreInput.style.borderColor = "";
        errorNombre.style.display = "none";
    });

    whatsappInput.addEventListener("input", () => {
        whatsappInput.style.borderColor = "";
        errorWhatsapp.style.display = "none";
    });

    // Envío del formulario
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        // Validar entradas antes de enviar
        const isNameValid = validateName();
        const isWhatsappValid = validateWhatsapp();

        if (!isNameValid || !isWhatsappValid) {
            return;
        }

        const nombre = nombreInput.value.trim();
        const whatsapp = whatsappInput.value.trim();

        // Deshabilitar botón y activar indicador de carga
        submitBtn.disabled = true;
        btnText.textContent = "Procesando...";
        btnSpinner.style.display = "block";

        // Función de redirección para evitar duplicación
        let redirected = false;
        const doRedirect = () => {
            if (!redirected) {
                redirected = true;
                window.location.href = WHATSAPP_GROUP_URL;
            }
        };

        // Redirección forzada (fallback) después de 1.8 segundos en caso de red lenta
        const redirectTimeout = setTimeout(() => {
            console.warn("La solicitud a Google Sheets tomó demasiado tiempo, redirigiendo a WhatsApp por seguridad de UX.");
            doRedirect();
        }, 1800);

        // Si el usuario configuró la URL de Google Apps Script, intentamos guardar los datos
        if (GOOGLE_APPS_SCRIPT_URL && GOOGLE_APPS_SCRIPT_URL !== "TU_URL_DE_APPS_SCRIPT_AQUI") {
            try {
                // Usamos 'no-cors' para evitar errores de CORS con redirecciones de Apps Script,
                // enviando los datos como URLSearchParams (application/x-www-form-urlencoded)
                const formData = new URLSearchParams();
                formData.append("nombre", nombre);
                formData.append("whatsapp", whatsapp);

                await fetch(GOOGLE_APPS_SCRIPT_URL, {
                    method: "POST",
                    mode: "no-cors",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    },
                    body: formData
                });

                // Si todo sale bien, limpiamos el timeout y redirigimos inmediatamente
                clearTimeout(redirectTimeout);
                doRedirect();
            } catch (error) {
                console.error("Error al enviar los datos a Google Sheets:", error);
                // Si falla, también redirigimos para no interrumpir el flujo
                clearTimeout(redirectTimeout);
                doRedirect();
            }
        } else {
            // Si la URL no está configurada, advertimos en consola y redirigimos inmediatamente
            console.info("Google Apps Script URL no configurada en app.js. Saltando envío de datos y redirigiendo a WhatsApp.");
            clearTimeout(redirectTimeout);
            // Simular un pequeño retardo de 400ms para que el spinner sea visible y dé sensación de proceso
            setTimeout(doRedirect, 400);
        }
    });

    // Función de validación del nombre
    function validateName() {
        const value = nombreInput.value.trim();
        if (value.length < 2) {
            nombreInput.style.borderColor = "var(--error-color)";
            errorNombre.textContent = "Por favor, escribe un nombre válido (mínimo 2 letras)";
            errorNombre.style.display = "block";
            return false;
        }
        return true;
    }

    // Función de validación del número de WhatsApp
    function validateWhatsapp() {
        const value = whatsappInput.value.trim();
        // Regex simple para validar números de teléfono (acepta código de país opcional con +, y entre 7 a 15 dígitos)
        const phoneRegex = /^\+?[0-9]{7,15}$/;

        if (!phoneRegex.test(value)) {
            whatsappInput.style.borderColor = "var(--error-color)";
            errorWhatsapp.textContent = "Ingresa un número de WhatsApp válido (solo números, entre 7 y 15 dígitos)";
            errorWhatsapp.style.display = "block";
            return false;
        }
        return true;
    }
});

