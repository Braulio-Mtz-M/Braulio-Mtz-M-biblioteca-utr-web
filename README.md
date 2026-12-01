# Sistema de Gestión Bibliotecaria UTR — Aplicación Web (Proyecto A)

Aplicación web frontend desarrollada con **React + Vite** para la gestión del inventario bibliográfico, préstamos estudiantiles y administración de usuarios de la **Universidad Tecnológica El Retoño (UTR)**.

---

## Tecnologías Utilizadas

* **Core:** React, Vite, JavaScript (ES6+)
* **Enrutamiento:** React Router DOM
* **Iconografía:** Lucide React
* **Estilos:** CSS3 modular con variables institucionales (`Inter`)
* **Seguridad y Autenticación:** Esquema Doble JWT (`x-api-token` + `Authorization: Bearer`) con persistencia en `localStorage`

---

## Arquitectura del Proyecto

```text
src/
├── components/
│   ├── Navbar.jsx          # Navegación dinámica según rol (ADMIN vs USER)
│   └── ProtectedRoute.jsx  # Guardia de rutas privadas y aislamiento de roles
├── context/
│   └── AuthContext.jsx     # Estado global de sesión JWT y datos del usuario
├── pages/
│   ├── AdminDashboard.jsx  # Panel exclusivo de administración (Libros, Préstamos, Usuarios)
│   ├── Dashboard.jsx       # Catálogo de libros con búsqueda, filtros y modal de préstamo
│   ├── Login.jsx           # Inicio de sesión con redirección automática por rol
│   ├── NotFound.jsx        # Vista de respaldo para rutas inexistentes (404)
│   ├── Perfil.jsx          # Información del estudiante e historial de préstamos
│   └── Register.jsx        # Registro de nuevos estudiantes
├── services/
│   ├── apiFetch.js         # Cliente HTTP genérico con inyección de doble token e interceptores 401/403
│   └── bibliotecaService.js# Servicios de consumo para /auth, /books, /loans y /users
├── utils/
│   └── isbnGenerator.js    # Generador automático de códigos ISBN-13 con dígito verificador
├── App.jsx                 # Definición de rutas públicas y protegidas
├── index.css               # Hoja de estilos global
└── main.jsx                # Punto de entrada de la aplicación
```

---

## Funcionalidades por Rol

### Estudiante (`USER`)
* **Autenticación:** Registro de cuenta nueva e inicio de sesión persistente.
* **Catálogo Bibliográfico:** Consulta en tiempo real con barra de búsqueda por título/autor y filtrado por categoría.
* **Solicitud de Préstamos:** Modal interactivo para reservar ejemplares disponibles seleccionando fecha estimada de devolución.
* **Perfil e Historial:** Visualización de datos de matrícula y seguimiento de estatus (`PRESTADO` / `DEVUELTO`).

### Administrador (`ADMIN`)
* **Vista Aislada:** Acceso exclusivo al panel administrativo (`/admin`), restringiendo vistas de estudiante.
* **Gestión de Inventario:** Registro y edición de libros con asignación automática de **ISBN-13**, creación de **categorías dinámicas** y control de stock.
* **Control de Préstamos:** Listado general de préstamos y registro de devoluciones con observaciones de recepción.
* **Gestión de Usuarios:** Búsqueda por nombre o matrícula, cambio de roles (`USER` / `ADMIN`) y baja lógica de cuentas.

---

## Instalación y Ejecución Local

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/Braulio-Mtz-M/Braulio-Mtz-M-biblioteca-utr-web.git
   cd Braulio-Mtz-M-biblioteca-utr-web
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno:**
   Crea un archivo `.env` en la raíz del proyecto tomando como base `.env.example`:
   ```env
   VITE_API_BASE_URL=https://proyecto-idgs9-v1.onrender.com
   VITE_API_APP_TOKEN=tu_token_de_aplicacion_aqui
   ```

4. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

---

## Flujo de Trabajo (GitFlow)

* `main`: Código estable listo para producción y despliegue.
* `develop`: Rama de integración continua de funcionalidades completadas.
* `feature/*`: Ramas individuales por módulo (`feature/auth-y-vistas-usuario`, `feature/panel-admin`).

---

## Autor

* **Braulio Martínez Mora** — Ingeniería en Desarrollo y Gestión de Software (IDGS), Universidad Tecnológica El Retoño (Equipo A2).