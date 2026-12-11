# Forja · Gym

App de gimnasio **mobile first** que funciona **sin conexión**. Todo (rutinas, entrenamientos, reflexiones) se guarda **solo en tu teléfono**.

## Qué tiene
- Rutinas propias, rutinas recomendadas (pecho, espalda, hombros, brazos, piernas, glúteos, core, full body, push/pull, en casa, HIIT) y planes semanales.
- Objetivos: volumen, definición, fuerza o salud general. Cambian series, repeticiones y descanso.
- Generador automático de rutinas según grupo muscular, objetivo, tiempo y equipamiento.
- 53 ejercicios con animaciones livianas (SVG, sin GIFs pesados) y consejos de técnica.
- Durante el entrenamiento: kg y repeticiones por serie, sugerencia de carga según la última vez, temporizador de descanso y de series por tiempo, comentario por ejercicio, opción "No pude".
- Lectura bíblica en el descanso: 57 pasajes (sobre todo del Nuevo Testamento) para leer a pantalla completa, preguntas de reflexión que se guardan y botón para abrir el pasaje en YouVersion (RVC, NBLA, NVI, RVR1960 o NTV).
- Rachas semanales, XP, niveles, logros y colores que se desbloquean.
- Progreso: constancia, volumen semanal, curva por ejercicio (1RM estimado), peso corporal y fuerza relativa.
- Exportar copia (JSON), historial (CSV para Excel) y reflexiones (texto). Importar copia.
- Frase motivacional cada vez que abrís la app.

## Publicar en GitHub Pages
1. Subí todos los archivos a la raíz del repositorio (`index.html` tiene que quedar en la raíz).
2. En el repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
3. Esperá 1–2 minutos y abrí `https://alopezreale.github.io/fit-app/`.

## Instalar en el celular
- **Android (Chrome):** abrí la página → menú ⋮ → **Agregar a la pantalla principal / Instalar app**.
- **iPhone (Safari):** botón Compartir → **Agregar a inicio**.

Después de abrirla una vez con internet, funciona sin conexión.

## Texto bíblico
El texto incluido es la **Reina-Valera 1909** (dominio público), con acentos de monosílabos actualizados (á → a). La fuente digital es [scrollmapper/bible_databases](https://github.com/scrollmapper/bible_databases).
Las versiones RVC, NBLA y NVI tienen derechos de autor, por eso se abren en YouVersion con un enlace.

## Actualizar la app
Si cambiás archivos, subí también un número nuevo en `VERSION` dentro de `sw.js` (por ejemplo `forja-1.0.1`) para que los teléfonos descarguen la versión nueva.
