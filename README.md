# Sitio de Arborismo — Agustín Hermosilla

Landing estática preparada para **GitHub Pages**. Presenta servicios de arborismo, credenciales informadas y un formulario que organiza las solicitudes en WhatsApp. La atención principal es en la **Región Metropolitana**; los trabajos en otras regiones se evalúan según traslado y condiciones de la faena.

## Sitio publicado

https://jocelyn-011.github.io/arborismo-agustin-hermosilla/

## Antes de publicar

Abre [`site-config.js`](site-config.js) y completa al menos:

```js
WHATSAPP_NUMBER: "56912345678", // solo dígitos; ejemplo de Chile
WHATSAPP_DISPLAY: "+56 9 1234 5678",
```

`WHATSAPP_NUMBER` es obligatorio para que funcionen los botones y el formulario. No subas claves, contraseñas ni información privada de clientes a este repositorio.

## Coordinación de trabajos

La página no publica una agenda ni fecha de reserva. Cada solicitud llega por WhatsApp con los datos del trabajo; el equipo revisa si puede realizar la faena, informa el valor y, si ambas partes aceptan, coordina la fecha directamente con el cliente.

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
- `script.js`: navegación, carrusel de faenas, validación y generación del mensaje de WhatsApp.
- `site-config.js`: número de WhatsApp y texto de cobertura.
- `assets/hero-agustin.png`: foto principal del equipo, preparada sin controles de captura.
- `assets/faena-altura.png`, `assets/palmera-faena.png` y `assets/corte-controlado.png`: carrusel de faenas mostrado en la cabecera.

## Notas de uso responsable

- La credencial se presenta como información entregada por el profesional; se recomienda enlazar una fuente oficial de verificación si se dispone de ella.
- No se muestra precio fijo: el valor depende de especie, altura, acceso, riesgo, residuos, traslado y servicios adicionales.
- Las direcciones y descripciones del cliente se envían solo en su mensaje de WhatsApp; esta página no almacena formularios ni datos de clientes.
- Las fotos no se cargan al sitio: la persona debe adjuntarlas manualmente dentro de WhatsApp. Esto evita guardar imágenes de predios y clientes en un repositorio público.
- No se publican pagos online, abonos, una política de cancelación ni un plazo fijo de respuesta hasta que el profesional los defina.
