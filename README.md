# Guía de Configuración de LiciAlerta

Esta landing page recopila los datos de los usuarios (Nombre y número de WhatsApp) y los envía a tu hoja de cálculo en Google Sheets, para luego redirigirlos a un grupo de WhatsApp de manera automática.

## Paso 1: Configurar la Hoja de Google Sheets
Tu hoja de cálculo ya está en esta ubicación:
`https://docs.google.com/spreadsheets/d/1M_IviTY5BQry5HVl9uDuB9yHAiZ1iGPWTp9Zwt466Ng/edit`

Asegúrate de que la hoja de cálculo contenga 3 columnas con las siguientes cabeceras en la primera fila:
*   **A1**: Fecha
*   **B1**: Nombre
*   **C1**: WhatsApp

---

## Paso 2: Crear el Google Apps Script
1.  En tu hoja de cálculo, ve al menú superior y selecciona **Extensiones** > **Apps Script**.
2.  Borra todo el código que aparezca en el editor (por defecto hay una función vacía `myFunction`).
3.  Copia y pega el siguiente código en el editor:

```javascript
function doPost(e) {
  // Abre la hoja por ID o usa la activa
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  try {
    var nombre = "";
    var whatsapp = "";
    
    // Procesar datos en formato formulario normal (application/x-www-form-urlencoded)
    if (e && e.parameter) {
      nombre = e.parameter.nombre || "";
      whatsapp = e.parameter.whatsapp || "";
    }
    
    // Agregar fila con: Fecha actual, Nombre, WhatsApp
    var fecha = new Date();
    sheet.appendRow([fecha, nombre, whatsapp]);
    
    return ContentService.createTextOutput(JSON.stringify({ "status": "success" }))
      .setMimeType(ContentService.MimeType.JSON)
      .setHeader("Access-Control-Allow-Origin", "*");
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ "status": "error", "message": error.toString() }))
      .setMimeType(ContentService.MimeType.JSON)
      .setHeader("Access-Control-Allow-Origin", "*");
  }
}
```

4.  Guarda el proyecto haciendo clic en el icono del **Disco** (o presiona `Ctrl + S`). Puedes ponerle un nombre al proyecto como "LiciAlerta API".

---

## Paso 3: Implementar como Aplicación Web
Para que la landing page pueda enviarle datos al script, este debe publicarse como una Aplicación Web pública:

1.  Haz clic en el botón azul **Implementar** (Deploy) en la esquina superior derecha del editor y selecciona **Nueva implementación** (New deployment).
2.  En la ventana emergente, haz clic en el icono de la **Engranaje** junto a "Seleccionar tipo" y elige **Aplicación web** (Web app).
3.  Configura las siguientes opciones:
    *   **Descripción**: `API de registro LiciAlerta`
    *   **Ejecutar como**: `Yo` (tu correo de Google)
    *   **Quién tiene acceso**: **Cualquiera** (Anyone)
4.  Haz clic en **Implementar**.
5.  *Nota*: Si es la primera vez, Google te pedirá "Autorizar acceso". Haz clic en **Autorizar acceso**, selecciona tu cuenta de Google, ve a **Configuración avanzada** (abajo a la izquierda en la ventana emergente) y haz clic en **Ir a LiciAlerta API (no seguro)**, y finalmente haz clic en **Permitir**.
6.  Una vez implementado, se abrirá una ventana con el título "Implementación completada". Copia la **URL de la aplicación web**. Tendrá un aspecto similar a:
    `https://script.google.com/macros/s/AKfycbz.../exec`

---

## Paso 4: Vincular la URL en la Landing Page
1.  Abre el archivo `app.js` de tu proyecto de landing page.
2.  En la línea 7, busca la variable `GOOGLE_APPS_SCRIPT_URL` y pega tu URL copiada dentro de las comillas.
    ```javascript
    const GOOGLE_APPS_SCRIPT_URL = "PEGAR_AQUI_TU_URL_DE_APPS_SCRIPT";
    ```
3.  Guarda el archivo `app.js`.

¡Listo! A partir de ese momento, cada vez que un usuario haga clic en **Registrarme** en la landing page, sus datos se escribirán en tu hoja de Google Sheets y será redirigido instantáneamente a tu grupo de WhatsApp.

