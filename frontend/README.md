# Norte Banco frontend

Aplicación React + Vite. Desde esta carpeta, instala dependencias e inicia el servidor local:

```bash
npm ci
npm run dev
```

Crea `.env.local` a partir de `.env.example` y define `VITE_API_URL` con la URL de la API. En Vercel, configura la misma variable en **Project Settings → Environment Variables**. La configuración raíz `vercel.json` también permite desplegar el frontend desde la raíz del monorepo.

Para generar los archivos de producción localmente:

```bash
npm run build
```
