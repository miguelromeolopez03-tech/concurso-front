# Concursillo — Frontend

Aplicación Angular del **Concursillo**: panel del presentador, pantalla del concursante, gestión de preguntas y ranking.

## Requisitos

- Node.js 20+
- Backend en marcha (`concurso-back` en `http://localhost:8080`)

## Arranque

```bash
npm install
npm start
```

Abre `http://localhost:4200`

Para que el concursante se conecte desde el móvil en la misma red:

```bash
ng serve --host 0.0.0.0
```

Y usa la IP de tu PC en el link que genera el host.

## Rutas

| Ruta | Uso |
|------|-----|
| `/host` | Panel presentador — crear partida |
| `/host/partida/:id` | Control en vivo de la partida |
| `/play/:id?token=...` | Pantalla del concursante (solo visual) |
| `/admin/preguntas` | CRUD de preguntas |
| `/ranking` | Ranking global |

## Flujo

1. Arranca el backend (`.\mvnw.cmd spring-boot:run` en `concurso-back`).
2. En `/host`, crea o selecciona concursante → **Crear partida**.
3. Copia el **link del concursante** y ábrelo en otro dispositivo.
4. Pulsa **Iniciar partida** cuando el concursante esté conectado.
5. Marca opciones, resuelve, usa comodines desde el panel host.

## Audio (opcional)

Añade en `src/assets/audio/`:

- `tense.mp3` — durante los 6 s de resolución
- `victory.mp3` — al ganar las 10 preguntas

## Configuración

`src/environments/environment.ts`:

```typescript
apiUrl: 'http://localhost:8080/api'
wsUrl: 'http://localhost:8080/ws'
```

## Stack

- Angular 19 (standalone)
- STOMP + SockJS (`@stomp/stompjs`, `sockjs-client`)
- canvas-confetti (victoria)

## Repositorio backend

https://github.com/miguelromeolopez03-tech/concurso-back
