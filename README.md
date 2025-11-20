# Sistema de Herramientas BRIQVEN

Sistema de gestión de préstamos de herramientas para la empresa BRIQVEN.

## 📋 Características

- ✅ Autenticación de usuarios (JWT)
- ✅ 3 perfiles: Sistema, Administrador, Almacén
- ✅ Gestión de inventario de herramientas
- ✅ Registro de préstamos con notificaciones por email
- ✅ Devoluciones parciales y totales
- ✅ Dashboard con estadísticas y gráficos
- ✅ Alertas de vencimientos
- ✅ Integración con API externa de RRHH

## 🛠️ Tecnologías

**Backend:**
- Node.js 18
- TypeScript
- Express
- MySQL
- JWT
- Nodemailer

**Frontend:**
- React 18
- TypeScript
- Material-UI (MUI)
- Recharts
- Axios

## 📦 Instalación

### Requisitos previos

- Node.js 18 o superior
- MySQL 8
- Docker (opcional)

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Editar .env con tus credenciales
npm run dev