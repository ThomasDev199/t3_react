# 🏦 Norte Banco

<p align="center">
  <strong>Tu vida avanza. Tu banco también.</strong><br />
  Una experiencia de banca digital construida como proyecto académico con React y FastAPI.
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white" />
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-Neon-4169e1?logo=postgresql&logoColor=white" />
  <img alt="Estado" src="https://img.shields.io/badge/estado-en%20desarrollo-86a96f" />
</p>

Norte Banco es una aplicación web demostrativa que reúne una interfaz bancaria para clientes y un panel administrativo. El frontend está desarrollado con React y Vite; la API usa FastAPI y PostgreSQL.

> [!IMPORTANT]
> Este proyecto es una **demostración académica**. Los saldos, ahorros y movimientos del panel cliente son simulados en el navegador; no procesa dinero ni transacciones bancarias reales. La autenticación y las funciones administrativas se conectan a la API.

## 🧭 Navegación

- [Características principales](#-características-principales)
- [Interfaz gráfica](#-interfaz-gráfica)
- [Arquitectura del proyecto](#-arquitectura-del-proyecto)
- [Tecnologías](#-tecnologías)
- [Ejecución local](#-ejecución-local)
- [Despliegue](#-despliegue)
- [Datos importantes del autor](#-datos-importantes-del-autor)
- [Vínculo al repositorio](#-vínculo-al-repositorio-github)

## ✨ Características principales

| Área | Funcionalidades |
| --- | --- |
| Acceso | Inicio de sesión, registro con validaciones y autenticación mediante token. |
| Inicio del cliente | Resumen del saldo, tarjeta digital, accesos rápidos y movimientos recientes. |
| Gestión personal | Secciones de transferencias, depósitos, movimientos y metas de ahorro simuladas. |
| Experiencia | Diseño adaptable a móvil y escritorio, tema claro/oscuro, navegación interactiva y animaciones. |
| Administración | Resumen operativo, búsqueda y filtros de usuarios, edición de datos, control de estado y verificación, notas internas e historial de auditoría. |
| Seguridad de API | Contraseñas protegidas con Argon2, rutas administrativas protegidas y configuración CORS para el frontend. |

<details>
  <summary>Ver rutas principales de la API</summary>

  | Método | Ruta | Uso |
  | --- | --- | --- |
  | `POST` | `/api/auth/register` | Registrar una cuenta cliente. |
  | `POST` | `/api/auth/login` | Iniciar sesión y obtener un token. |
  | `GET` | `/api/auth/me` | Consultar la cuenta autenticada. |
  | `GET` | `/api/admin/overview` | Consultar indicadores del panel administrativo. |
  | `GET` | `/api/admin/users` | Listar y filtrar usuarios. |
  | `PATCH` | `/api/admin/users/{user_id}` | Actualizar datos y estado de un usuario. |
  | `GET` | `/api/admin/audit` | Consultar eventos de auditoría. |
  | `GET` | `/api/health` | Comprobar el estado de la API. |
</details>

## 🖥️ Interfaz gráfica

La interfaz está organizada en tres experiencias para que cada usuario encuentre sus tareas rápidamente:

1. **Página pública:** presentación de Norte Banco y acceso al inicio de sesión.
2. **Panel del cliente:** resumen financiero visual, tarjeta, movimientos y accesos a las funciones de ahorro y dinero.
3. **Panel de administración:** indicadores, tabla de usuarios con filtros y edición, y consulta de actividad administrativa.

La navegación se adapta a pantallas pequeñas, incluye tema claro y oscuro y utiliza animaciones ligeras para las transiciones. Las operaciones financieras del panel cliente son una maqueta interactiva y se guardan localmente en el navegador.

## 🏗️ Arquitectura del proyecto

```mermaid
flowchart LR
    U[Cliente o administrador] --> FE[Frontend React + Vite]
    FE -->|HTTPS / JSON| API[API FastAPI]
    API --> AUTH[Autenticación JWT y Argon2]
    API --> ADMIN[Rutas administrativas]
    API --> DB[(PostgreSQL en Neon)]
    FE -. "VITE_API_URL" .-> API
```

```text
t3_react/
├── frontend/
│   ├── src/
│   │   ├── components/     # Marca, tarjetas, secciones y carga
│   │   ├── data/           # Navegación y datos de demostración
│   │   ├── layouts/        # Panel cliente y panel administrador
│   │   ├── pages/          # Acceso, página pública y secciones
│   │   └── services/       # Cliente HTTP para la API
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── app/
│   │   ├── routers/        # Rutas de autenticación y administración
│   │   ├── config.py       # Configuración y orígenes CORS
│   │   ├── database.py     # Conexión SQLAlchemy
│   │   ├── models.py       # Modelo de usuario
│   │   └── security.py     # Hashes y tokens
│   └── requirements.txt
├── vercel.json             # Build del frontend
└── README.md
```

## 🧰 Tecnologías

- **Frontend:** React 19, Vite, Material UI, Framer Motion y React Router.
- **Backend:** Python, FastAPI, SQLAlchemy y Pydantic.
- **Base de datos:** PostgreSQL alojado en Neon.
- **Autenticación:** JWT y hash de contraseñas Argon2.
- **Despliegue:** Vercel para el frontend y Render para la API.

## 🚀 Ejecución local

### Requisitos

- Node.js y npm.
- Python 3.11 o posterior.
- Una base de datos PostgreSQL (por ejemplo, Neon).

### 1. Configurar e iniciar el backend

Desde la raíz del repositorio, en PowerShell:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Completa `backend/.env` con `DATABASE_URL`, `SECRET_KEY` y, si deseas crear el administrador inicial, `ADMIN_EMAIL` y `ADMIN_PASSWORD`. Después inicia la API:

```powershell
uvicorn app.main:app --reload
```

La API local queda en `http://localhost:8000`; su documentación interactiva está en [`/docs`](http://localhost:8000/docs).

### 2. Configurar e iniciar el frontend

En otra terminal, desde la raíz:

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

En `frontend/.env.local`, deja `VITE_API_URL=http://localhost:8000` para desarrollo local. Vite estará disponible en `http://localhost:5173`.

## ☁️ Despliegue

<details>
  <summary>Configuración de Vercel y Render</summary>

  **Vercel (frontend)**

  - Conecta el repositorio de GitHub.
  - Configura `VITE_API_URL` con la URL base de la API, por ejemplo `https://tu-api.onrender.com` (sin `/api/health`).
  - Si usas despliegues Preview, habilita la variable también para **Preview**.
  - La configuración del repositorio compila el frontend desde `frontend/`.

  **Render (backend)**

  - Directorio raíz: `backend`.
  - Comando de compilación: `pip install -r requirements.txt`.
  - Comando de inicio: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
  - Configura `DATABASE_URL`, `SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` y `FRONTEND_ORIGINS` como variables de entorno.
  - `FRONTEND_ORIGINS` debe incluir el dominio de producción de Vercel.

</details>

> 🔐 Nunca guardes `.env`, contraseñas, tokens o claves privadas en GitHub. Usa las variables de entorno del servicio de despliegue.

## 👤 Datos importantes del autor

| Dato | Información |
| --- | --- |
| Autor | **ThomasDev199** |
| Perfil de GitHub | [github.com/ThomasDev199](https://github.com/ThomasDev199) |
| Proyecto | Norte Banco — aplicación web demostrativa de banca digital |
| Repositorio | [ThomasDev199/t3_react](https://github.com/ThomasDev199/t3_react) |

## 🔗 Vínculo al repositorio GitHub

**Repositorio del proyecto:** [https://github.com/ThomasDev199/t3_react](https://github.com/ThomasDev199/t3_react)

> Copia ese vínculo en el campo **“Vínculo”** de la entrega.

---

<p align="center">Hecho con React, FastAPI y ganas de aprender · Norte Banco © 2026</p>
