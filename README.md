# Deeplink Redirect Service

Servicio mínimo basado en Express que actúa como puente entre la página H5 de Tuya y el esquema de deeplink de la app UniverX. Tuya exige que el `redirect_uri` sea HTTPS; este servicio recibe la llamada y redirige automáticamente al esquema interno (`audaxuniverxio://…`) conservando todos los parámetros (`code`, `state`, etc.).

## Configuración

1. Copia el archivo `.env.example` a `.env` y ajusta los valores:

```env
PORT=4000
DEEPLINK_TARGET_URL=audaxuniverxio://tuya/oauth-callback
ALLOWED_TUYA_HOSTS=app-h5.iot320.com
```

- `PORT`: puerto HTTP donde correrá el servicio.
- `DEEPLINK_TARGET_URL`: deeplink registrado en la app. Puedes cambiarlo por la variante `dev` si lo necesitas.
- `ALLOWED_TUYA_HOSTS`: lista separada por comas para restringir quién puede invocar el endpoint (opcional).

2. Instala dependencias: `npm install` (ya incluido en el repo).

## Scripts

| Script | Descripción |
| ------ | ----------- |
| `npm run dev` | Ejecuta el servidor con recarga en caliente (ts-node-dev). |
| `npm run build` | Transpila TypeScript a `dist/`. |
| `npm start` | Levanta la versión compilada desde `dist`. |

## Uso

Una vez corriendo (por ejemplo en `https://univerx.com/tuya/oauth-callback` detrás de un proxy HTTPS), configura la URL en Tuya como `Callback URL`. Cuando Tuya redirija con `code` y `state`, el servicio devolverá un `302` a:

```
audaxuniverxio://tuya/oauth-callback?code=...&state=...
```

La app recibe el deeplink y continúa con el intercambio de tokens.
