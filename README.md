# Prisma

Aplicación independiente con React, Vite y Tailwind 4. Usa Node 24. Ejecuta npm ci y npm run dev para instalar y arrancar, npm test para las pruebas y npm run build para generar dist.

## Acceso

La cuenta demo@prisma.test usa la contraseña prisma123. El botón de prueba entra directamente. La sesión simulada se guarda en sessionStorage y la protección de rutas es solo de interfaz. No uses datos confidenciales. No hay servidor de autenticación ni sincronización.

## Navegación

Abre #/login o #/PAY/Tablero. Selecciona otro proyecto en el menú lateral. Ctrl K enfoca la búsqueda. Filtra pulsando las iniciales o seleccionando prioridad. Abre una tarjeta para editarla o arrástrala entre columnas. En Lista y Resumen se incluye el backlog. En Backlog puedes pasar tareas al sprint activo y viceversa.

## Estilos y datos

En src/style.css se definen las variables de Tailwind para colores, temas y modo oscuro. La paleta y el modo están disponibles en el login y en el tablero. El navegador guarda estas preferencias y las tareas en localStorage bajo prisma.*. Los proyectos y personas de ejemplo se definen en src/model.js.

