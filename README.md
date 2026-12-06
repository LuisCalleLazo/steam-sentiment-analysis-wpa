# Steam Sentiment Analysis — Dashboard web

Aplicación web en React + TypeScript que muestra el análisis de sentimientos de las reseñas de Steam
de cualquier juego: busca el juego, lanza la extracción de sus reseñas en la API, sigue el progreso
en tiempo real y presenta indicadores, gráficos, comparativas, conclusiones, un explorador de
reseñas y un ranking entre juegos. Desde aquí también se descargan los informes PDF.

Todos los datos provienen de la API [`steam-sentiment-analysis-api`](../steam-sentiment-analysis-api);
el frontend no contiene datos de ejemplo ni calcula estadísticas por su cuenta.

---

## Tecnologías

| | |
|---|---|
| UI | React 19 + TypeScript 6 |
| Build | Vite 8 |
| Gráficos | Recharts 3 (evolución temporal e histogramas) y barras segmentadas propias en HTML/CSS |
| Buscador | react-select (búsqueda asíncrona con espera de 300 ms) |
| Lint | oxlint |

## Estructura de carpetas

```
steam-sentiment-analysis-wpa/
├── index.html
├── package.json
├── vite.config.ts
├── .env.example                # VITE_API_URL
└── src/
    ├── main.tsx
    ├── App.tsx                 # estado, carga de datos, sondeo de la sincronización y maquetación
    ├── App.css                 # tema oscuro y rejilla responsiva de 12 columnas
    ├── index.css
    ├── services/api.ts         # todas las llamadas HTTP a la API (incluida la descarga de PDF)
    ├── types/index.ts          # DTOs que reflejan las respuestas de la API
    ├── utils/format.ts         # formato es-ES y colores de sentimiento
    └── components/
        ├── GameSearchSelect.tsx      # buscador de juegos de Steam
        ├── GameOverview.tsx          # ficha del juego
        ├── SyncPanel.tsx             # progreso de la extracción (almacenadas / disponibles / pendientes)
        ├── DateFilterBar.tsx         # periodo global (preajustes y rango personalizado)
        ├── KpiGrid.tsx               # indicadores principales
        ├── SentimentDistribution.tsx # distribución y comparativa Steam vs. análisis
        ├── InsightsPanel.tsx         # resumen ejecutivo y conclusiones
        ├── SentimentTimeline.tsx     # volumen por periodo y % positivas
        ├── PlaytimeSentiment.tsx     # sentimiento según horas jugadas
        ├── RelevancePanel.tsx        # comentarios no clasificables y sus motivos
        ├── HistogramChart.tsx        # histogramas de puntuación y horas
        ├── EquationsPanel.tsx        # estadística descriptiva con sus fórmulas
        ├── CommentsSection.tsx       # explorador de reseñas (filtros, búsqueda, orden, paginación)
        ├── RankingPanel.tsx          # ranking comparativo entre juegos
        ├── SectionTabs.tsx           # pestañas: Resumen general · Modelos de análisis · Reseñas
        ├── ModelComparisonPanel.tsx  # comparativa de los tres modelos del cuaderno
        ├── SegmentedBar.tsx          # barra 100 % reutilizable
        └── charts/ChartTooltip.tsx   # tooltip común de los gráficos
```

## Requisitos

* Node.js 20.19+ o 22.12+ (requisito de Vite 8) y npm.
* La API en ejecución (ver su README) con MongoDB.

## Instalación y configuración

```powershell
cd steam-sentiment-analysis-wpa
npm install
Copy-Item .env.example .env
```

`.env`:

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `VITE_API_URL` | URL base de la API, **incluyendo** `/api` | `http://localhost:5181/api` |

`.env` está en `.gitignore`. Si la variable falta, la aplicación muestra un error explicativo.

## Ejecución

```powershell
npm run dev       # servidor de desarrollo en http://localhost:5173
npm run build     # comprobación de tipos + build de producción en dist/
npm run preview   # sirve el build de producción
npm run lint      # oxlint
```

## Funcionamiento

### Flujo

1. Se busca un juego en el buscador (o se elige uno del ranking).
2. La app consulta `GET /api/comment/sync-status`. Si el juego nunca se sincronizó, lanza
   `POST /api/comment/sync` automáticamente.
3. Mientras la extracción está activa, consulta el progreso cada 3 s y refresca los gráficos a medida
   que llegan reseñas (cada ~9 s) y al terminar. El panel muestra fase, reseñas almacenadas,
   disponibles en Steam, pendientes, cobertura, páginas leídas, nuevas/actualizadas y reintentos.
4. Mientras descarga, el botón **«⏸ Pausar»** detiene la extracción de forma segura: lo ya descargado
   se conserva y se sigue mostrando en el análisis. El panel indica «Pausando…» hasta que la API
   confirma la pausa y después «En pausa».
5. **«▶ Reanudar»** continúa exactamente desde donde se pausó. Cuando no hay nada en curso, el botón
   «Actualizar reseñas» lanza otra sincronización: descarga las reseñas nuevas y continúa el histórico
   desde donde quedó.

### Dashboard

Debajo de los indicadores principales, el panel del juego se organiza en tres pestañas:
**Resumen general**, **Modelos de análisis** y **Reseñas**.

#### Resumen general

* **Indicadores**: reseñas analizadas, % positivas, neutrales y negativas (sobre reseñas relevantes),
  % no clasificables y aprobación mínima con un 95 % de confianza (límite de Wilson).
* **Distribución del sentimiento** y **comparativa** entre la recomendación binaria de Steam y la
  clasificación del análisis, con la concordancia texto–voto y la confianza media.
* **Resumen ejecutivo y conclusiones** redactados por la API a partir de los datos.
* **Evolución temporal**: reseñas por día/semana/mes apiladas por sentimiento y, en un gráfico aparte,
  el % de positivas de cada periodo (los periodos sin datos no se dibujan).
* **Sentimiento según horas jugadas** (< 2 h, 2–10 h, 10–50 h, 50–200 h, ≥ 200 h).
* **Relevancia**: motivos por los que se descartaron reseñas, conflictos tono–voto y sarcasmo.
* **Histogramas** de la puntuación de sentimiento (−1 a +1) y de las horas jugadas.
* **Indicadores y ecuaciones**: media, mediana, desviación estándar, coeficiente de variación,
  correlación de Pearson, índice de polarización, límite de Wilson y concordancia.
#### Modelos de análisis

Comparativa de los tres modelos del cuaderno `ScriptModelos/ComentariosSteam.ipynb`, en este orden:

1. **Estado y cobertura**: si el servicio de modelos está disponible y cuántas reseñas ya analizaron
   los tres modelos (con un botón para analizar las pendientes).
2. **Una tarjeta por modelo** (Nivel 1 Léxico, Nivel 2 TF-IDF + regresión logística, Nivel 3
   Transformer): técnica, librería, % de positivas, distribución, exactitud, F1 macro y confianza
   media. El mejor por F1 macro se marca.
3. **Tabla de métricas** frente a la recomendación de Steam sobre el 20 % de prueba de TF-IDF:
   exactitud, exactitud sin neutrales, F1 macro, precisión/recall/F1 de cada clase y % de neutrales,
   con el mejor valor de cada fila resaltado y un aviso cuando las clases están desbalanceadas.
4. **Distribución del sentimiento por modelo**, junto a la recomendación de Steam y al análisis combinado
   del sistema.
5. **Concordancia entre modelos**: pares y porcentaje de reseñas en las que coinciden los tres.
6. **Entrenamiento de TF-IDF** en ese juego: tamaños de entrenamiento y prueba, exactitud y el
   `classification_report`.

#### Reseñas

* **Explorador de reseñas**: la positiva y la negativa más votadas como útiles, filtro por sentimiento
  (incluidas las no clasificables), búsqueda de texto, orden (recientes, útiles, horas) y paginación.
  Cada reseña muestra su sentimiento, el voto del autor, la confianza, avisos de sarcasmo o tono
  contrario al voto y lo que dijo cada uno de los tres modelos (o «pendiente» si aún no se analizó).
* **Ranking**: juegos analizados ordenados por Wilson, con su distribución de sentimiento. Al pulsar
  una fila se abre ese juego.

El filtro de **periodo** es único y afecta a todos los gráficos, tablas, reseñas y al informe PDF.

### Colores

El sentimiento usa una escala de polaridad azul (positivo) ↔ rojo (negativo) con gris neutro, y un
gris pizarra para los no clasificables. Los colores se validaron para daltonismo sobre el fondo
oscuro; como el par rojo–gris queda en el margen mínimo, todos los gráficos muestran además leyenda,
etiquetas o valores, de modo que la información nunca depende solo del color.

### Reportes PDF

* «Descargar informe PDF» (cabecera) → `GET /api/report/game` con el juego y el periodo actuales.
* «Descargar ranking PDF» (ranking) → `GET /api/report/ranking`.

Los PDF los genera la API con QuestPDF; el navegador los descarga con el nombre que envía el servidor.

## Endpoints utilizados

Todos están en `src/services/api.ts`:

| Función | Endpoint |
|---------|----------|
| `searchGames` | `GET /game/list?search=` |
| `fetchGame` | `GET /game?gameId=` |
| `getSyncStatus` / `startSync` / `pauseSync` | `GET /comment/sync-status`, `POST /comment/sync`, `POST /comment/sync/pause` |
| `getComments` | `GET /comment/list` |
| `getHighlights` | `GET /comment/highlights` |
| `getGameStats` | `GET /sentiment/stats` |
| `getHoursHistogram` | `GET /sentiment/histogram` |
| `getRankedGames` | `GET /sentiment/ranked` |
| `downloadGameReport` / `downloadRankingReport` | `GET /report/game`, `GET /report/ranking` |
| `getModelsStatus` | `GET /models/status` |

## Ejecutar los tres proyectos

1. MongoDB en marcha (por ejemplo `docker run -d -p 27017:27017 mongo:8`).
2. Servicio de modelos (opcional, necesario para la pestaña «Modelos de análisis»): ver el README de
   `steam-sentiment-analysis-models` (`uvicorn app.main:app --port 8000`).
3. API:
   ```powershell
   cd steam-sentiment-analysis-api
   $env:MongoDbSettings__ConnectionString = "mongodb://localhost:27017"
   dotnet run --project SteamSentimentAnalysis --launch-profile http
   ```
4. Frontend (en otra terminal):
   ```powershell
   cd steam-sentiment-analysis-wpa
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```
5. Abre `http://localhost:5173` y busca un juego.
