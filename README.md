# 🎟️ Sistema de Rifas y Sorteos en Línea (RifaMaster)

Plataforma web moderna y completa para la venta y control de boletos de rifas con **React.js**, **Node.js (Express)**, **PostgreSQL** y **Notificaciones directas a WhatsApp**.

---

## 🌟 Características Principales

### 📱 1. Panel Público (Para los Participantes)
* **Tablero Interactivo de Números:** Cuadrícula visual dinámica (00-99 o 000-999) con estados en tiempo real (*Disponible, Seleccionado, Reservado, Pagado, Bloqueado*).
* **Filtros y Buscador Rápido:** Encuentra números específicos al instante o filtra por disponibilidad.
* **🎲 Selección Aleatoria ("Número de la Suerte"):** Elige automáticamente uno o varios números disponibles.
* **Barra Flotante de Compra:** Cálculo dinámico del total acumulado según el valor del boleto.
* **📲 Notificación Inmediata por WhatsApp:** Al confirmar la reserva, se genera el formato oficial y se abre de forma automática el chat de WhatsApp con el administrador con todos los datos pre-cargados (Números, Nombre, Teléfono, Total a Pagar y Fecha).

### ⚙️ 2. Panel Administrativo (Para el Organizador)
* **Control de Números:**
  * Bloquear o pausar números para que nadie los elija.
  * Desbloquear y liberar números.
  * Marcar boletos como **Pagados** una vez verificado el comprobante.
* **Herramienta de Bloqueo Masivo:** Permite bloquear o liberar múltiples números a la vez separados por coma (ej: `05, 12, 45, 99`).
* **🧹 Limpieza / Reinicio de Rifa:** Botón con confirmación para liberar todos los boletos y reiniciar la rifa desde cero en un solo clic.
* **➕ Gestión Multirrifa:** Crea tantas rifas como desees, asignando nombre, premio mayor, valor del boleto, total de números (100 o 1000), fecha de sorteo, imagen y número de WhatsApp del organizador.
* **💬 Chat Directo con Compradores:** Botón para abrir el WhatsApp de cualquier comprador directamente desde la tabla de control.
* **Métricas en Tiempo Real:** Total recaudado, proyección financiera, boletos libres y porcentaje vendido.

---

## 🏗️ Estructura del Proyecto

```
Rifa/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # Conexión Pool PostgreSQL con Fallback híbrido
│   │   ├── controllers/
│   │   │   ├── raffleController.js   # CRUD de rifas y reinicio
│   │   │   └── ticketController.js   # Reservas, bloqueos y WhatsApp
│   │   ├── routes/
│   │   │   ├── raffleRoutes.js
│   │   │   └── ticketRoutes.js
│   │   ├── services/
│   │   │   ├── storeService.js       # Almacén híbrido (PostgreSQL / Memoria)
│   │   │   └── whatsappService.js    # Formateo y enlaces de WhatsApp
│   │   ├── db/
│   │   │   ├── schema.sql            # Tablas e índices SQL
│   │   │   └── initDb.js             # Script de inicialización
│   │   └── server.js                 # Servidor Express
│   ├── .env                          # Variables de entorno locales
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx            # Barra superior y cambio de panel
│   │   │   ├── RaffleHero.jsx        # Banner, premio, progreso y métricas
│   │   │   ├── NumberGrid.jsx        # Tablero de números interactivo
│   │   │   ├── SelectionBar.jsx      # Barra fija inferior de compra
│   │   │   ├── PurchaseModal.jsx     # Formulario y enlace a WhatsApp
│   │   │   ├── AdminPanel.jsx        # Panel administrativo completo
│   │   │   └── CreateRaffleModal.jsx # Creador de nuevas rifas
│   │   ├── services/
│   │   │   └── api.js                # Cliente de consumo HTTP
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css                 # Sistema de diseño (Dark, Glassmorphism)
│   ├── vite.config.js
│   └── package.json
└── package.json
```

---

## 🚀 Guía de Inicio Rápido

### 1. Requisitos Previos
* **Node.js** v18 o superior.
* **PostgreSQL** instalado (opcional para comenzar de inmediato, ya que el sistema incluye *Modo Híbrido en memoria* para que puedas probar la aplicación desde el primer segundo).

---

### 2. Configurar el Backend

1. Entra a la carpeta `backend`:
   ```bash
   cd backend
   ```
2. Revisa el archivo `.env` (ya viene preconfigurado con valores de desarrollo):
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=postgres
   DB_NAME=rifas_db
   ADMIN_WHATSAPP=573001234567
   ```
   > 💡 **Nota sobre WhatsApp:** Coloca el número del organizador con su código de país, sin espacios ni signos `+` (Ejemplo Colombia: `573001234567`, México: `5215512345678`).

3. **(Opcional) Inicializar PostgreSQL:**
   Si tienes tu base de datos PostgreSQL lista y encendida, corre:
   ```bash
   npm run db:init
   ```
   Esto creará automáticamente las tablas `raffles` y `tickets` con sus índices y datos de prueba.

4. Inicia el servidor backend:
   ```bash
   npm run dev
   ```
   El servidor estará disponible en `http://localhost:5000`.

---

### 3. Iniciar el Frontend (React)

En una nueva terminal:
```bash
cd frontend
npm run dev
```

Abre tu navegador en `http://localhost:5173`.

---

## 📱 Flujo de Notificación de WhatsApp

Cuando un participante hace clic en **"Apartar con WhatsApp"** e ingresa sus datos:
1. El sistema registra la reserva en la base de datos cambiando el estado del número a `reserved`.
2. El backend genera el mensaje oficial formateado:
   ```text
   🔔 *¡NUEVA SELECCIÓN DE BOLETOS!* 🎟️
   ━━━━━━━━━━━━━━━━━━
   🏆 *Rifa:* Gran Rifa Tecnológica 2026
   🔢 *Número(s):* #07, #24
   💵 *Valor por boleto:* $10.00
   💰 *Total a Liquidar:* $20.00
   ━━━━━━━━━━━━━━━━━━
   👤 *Datos del Comprador:*
   • *Nombre:* Juan Pérez
   • *Teléfono:* +57 300 123 4567
   • *Correo:* juan@ejemplo.com
   📅 *Fecha:* 26/10/2026, 21:30
   ━━━━━━━━━━━━━━━━━━
   ⚡ *Estado:* Pendiente de confirmación de pago.
   ```
3. Se abre automáticamente la pestaña de WhatsApp hacia el número del administrador con el mensaje listo para enviar con un solo toque.

---

## 🛠️ Endpoints API Principales

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/raffles` | Listar todas las rifas disponibles |
| `POST` | `/api/raffles` | Crear una nueva rifa y autogenerar sus boletos |
| `DELETE` | `/api/raffles/:id` | Eliminar una rifa existente |
| `POST` | `/api/raffles/:id/reset` | Reiniciar y liberar todos los boletos de una rifa |
| `GET` | `/api/raffles/:id/tickets` | Obtener todos los boletos y estados de la rifa |
| `POST` | `/api/raffles/:id/tickets/reserve` | Reservar boletos y generar alerta de WhatsApp |
| `PATCH` | `/api/raffles/:id/tickets/:number` | Actualizar estado de boleto (bloquear, pagar, etc.) |
| `POST` | `/api/raffles/:id/tickets/bulk-update` | Actualización o bloqueo masivo de números |
