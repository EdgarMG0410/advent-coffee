# ☕ Bitácora de Adviento

Calendario de adviento de café hecho con AdonisJS 6: 24 puertas (1–24 de diciembre), una por café.
En cada día guardas:

- **El café**: no tiene nombre; se describe con seis entidades reutilizables — productor, varietal, proceso, región/origen, casa tostadora y tueste. El formulario autocompleta con lo que ya usaste y no duplica ("Lavado" = "lavado").
- **La receta**: se importa desde Drippia pegando el link `drippia.app/r/…` o el código de 7 letras (también rellena productor ← `farm`, varietal, proceso, región y tueste), o se escribe a mano.
- **Tu bitácora**: calificación en tazas, notas de cata (chips + notas libres), perfil sensorial y lo que escribas.
- **Acompañantes**: quién tomó café contigo y qué notas percibió.
- **Fotos** para el recuerdo (se ven como polaroids y la primera es la portada de la puerta).

## Arrancar

```bash
npm install
node ace migration:run
npm run dev
```

Abre http://localhost:3333.

## Configuración (`.env`)

| Variable | Para qué |
| --- | --- |
| `ADVENT_YEAR` | Año del calendario (2026). |
| `ADVENT_TZ` | Zona horaria con la que se abre cada puerta (`America/Mexico_City`). |
| `ADVENT_UNLOCK_ALL` | `true` abre todas las puertas (útil para probar). |
| `DRIPPIA_API_URL` | API de Drippia de donde se leen las recetas compartidas. |

## Dónde quedan tus recuerdos

En **Neon** (proyecto `advent-coffee`, rama `production`):

- La base es Lakebase Postgres (`DATABASE_URL`, con pooling, driver `pg`).
- Las fotos van al bucket privado `uploads` de Neon Object Storage y se sirven con enlaces firmados desde `/recuerdos/:archivo`.

`neon env pull` escribe las variables en `.env`, y `node ace migration:run` crea las tablas.
Sin `DATABASE_URL`, la app cae a SQLite local (`storage/db.sqlite3`).

## Tests

```bash
node ace test
```
