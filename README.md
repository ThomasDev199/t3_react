# Norte Banco

Aplicación bancaria demostrativa con un frontend React/Vite y una API FastAPI conectada a PostgreSQL en Neon.

## Estructura

- `frontend/`: aplicación web.
- `backend/`: API, autenticación y funciones administrativas.
- `vercel.json`: build del frontend desde la raíz del repositorio.

## Desarrollo local

1. Configura `backend/.env` a partir de `backend/.env.example`.
2. En `backend/`, instala las dependencias Python y ejecuta `uvicorn app.main:app --reload`.
3. En `frontend/`, ejecuta `npm ci` y `npm run dev`. Define `VITE_API_URL` en `frontend/.env.local` si la API no está en `http://localhost:8000`.

Consulta [backend/README.md](backend/README.md) para la configuración de la API.

## Despliegue

- **Vercel:** conecta el repositorio. `vercel.json` instala y compila `frontend/`. Configura `VITE_API_URL` con la URL pública de la API en Render.
- **Render:** configura el servicio web con directorio raíz `backend`, build `pip install -r requirements.txt` y start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Define `DATABASE_URL`, `SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` y `FRONTEND_ORIGINS` en el entorno de Render; este último debe incluir el dominio de Vercel.

No subas archivos `.env`, claves ni credenciales al repositorio.
