# Backend FastAPI + Neon

## Requisitos

- Python 3.11 o posterior.
- PostgreSQL en Neon.
- Node.js para el frontend.

## Desarrollo local

1. Copia `backend/.env.example` a `backend/.env` y configura `DATABASE_URL`, `SECRET_KEY` y las credenciales del primer administrador. Conserva `sslmode=require` en la URL de Neon.
2. Desde `backend`, crea el entorno virtual, instala dependencias e inicia la API:

   ```powershell
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

3. Desde `frontend`, ejecuta `npm ci` y `npm run dev`. Para una API distinta de `http://localhost:8000`, define `VITE_API_URL` en `frontend/.env.local` usando `frontend/.env.example` como referencia.
4. La API queda disponible en `http://localhost:8000`; la documentación interactiva está en `/docs`.

Al arrancar, la API crea las tablas y agrega las columnas administrativas que falten. El registro público siempre crea clientes. Las contraseñas se guardan con Argon2.

## Despliegue en Render

Configura el servicio web con:

- Directorio raíz: `backend`.
- Comando de compilación: `pip install -r requirements.txt`.
- Comando de inicio: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- Health check: `/api/health`.

Define `DATABASE_URL`, `SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` y `FRONTEND_ORIGINS` en las variables de entorno del servicio. `FRONTEND_ORIGINS` debe incluir el dominio de producción de Vercel.

## Rutas principales

- `POST /api/auth/register`: crea una cuenta cliente.
- `POST /api/auth/login`: inicia sesión.
- `GET /api/auth/me`: devuelve la cuenta asociada al JWT.
- `GET /api/admin/overview`: métricas administrativas.
- `GET /api/admin/users`: listado de usuarios.
- `POST /api/admin/users`: crea una cuenta desde el panel.
- `PATCH /api/admin/users/{user_id}`: actualiza datos y acceso.
- `GET /api/admin/audit`: historial administrativo.
- `GET /api/health`: estado de la API.
