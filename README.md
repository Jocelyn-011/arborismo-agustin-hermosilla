# Sitio de Arborismo — Agustín Hermosilla

Landing estática preparada para **GitHub Pages**. Incluye servicios, presentación profesional, credenciales informadas, agenda de fechas tentativas y un formulario que envía la solicitud completa a WhatsApp. La cobertura pública está delimitada a la **Región Metropolitana**.

## Antes de publicar

Abre [`calendar-config.js`](calendar-config.js) y completa al menos:

```js
WHATSAPP_NUMBER: "56912345678", // solo dígitos; ejemplo de Chile
WHATSAPP_DISPLAY: "+56 9 1234 5678",
BOOKING_URL: "",
```

`WHATSAPP_NUMBER` es obligatorio para que funcionen los botones y el formulario. No subas claves, contraseñas ni información privada de clientes a este repositorio.

## Agenda: forma recomendada

GitHub Pages es un sitio estático: por sí solo no puede bloquear una fecha para todos los visitantes cuando alguien reserva. La solución más simple y segura es crear una **agenda de reservas de Google Calendar** y pegar su enlace público en `BOOKING_URL`.

1. Crea una agenda de citas/visitas técnicas en Google Calendar.
2. Define días laborales, duración, límite de reservas y calendarios que deben considerarse como ocupados.
3. Copia el enlace de la agenda y pégalo en `BOOKING_URL`.
4. Mantén la fecha del formulario como una solicitud tentativa: la reserva solo se confirma después de evaluar y aceptar la faena.

Como alternativa manual, agrega las fechas confirmadas en `BLOCKED_DATES`:

```js
BLOCKED_DATES: ["2027-01-13", "2027-01-20"],
```

Esto actualizará el calendario público al volver a publicar el sitio, pero no reemplaza una agenda real.

## Publicar en GitHub Pages

1. Crea un repositorio nuevo en GitHub, por ejemplo `arborismo-agustin`.
2. Sube estos archivos a la rama `main`.
3. En GitHub, entra a **Settings → Pages**.
4. En **Build and deployment**, selecciona **Deploy from a branch**.
5. Elige la rama `main` y la carpeta `/(root)`, luego guarda.
6. GitHub mostrará la URL pública al finalizar el despliegue.

## Archivos principales

- `index.html`: contenido y estructura del sitio.
- `styles.css`: diseño adaptable a celular y computador.
- `script.js`: calendario, validación y generación del mensaje WhatsApp.
- `calendar-config.js`: número de WhatsApp, agenda externa, días de trabajo y fechas bloqueadas.
- `assets/hero-arborista.png`: imagen de cabecera original generada para este sitio.

## Notas de uso responsable

- La credencial se presenta como información entregada por el profesional; se recomienda enlazar una fuente oficial de verificación si se dispone de ella.
- No se muestra precio fijo: el valor depende de especie, altura, acceso, riesgo, residuos y servicios adicionales.
- Las direcciones y descripciones del cliente se envían solo en su mensaje de WhatsApp; esta página no almacena formularios ni datos de clientes.
- Las fotos no se cargan al sitio: la persona debe adjuntarlas manualmente dentro de WhatsApp. Esto evita guardar imágenes de predios y clientes en un repositorio público.
- No se publican pagos online, abonos, una política de cancelación ni un plazo fijo de respuesta hasta que el profesional los defina.
