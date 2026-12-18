<div align="center">

# 🥊 FightFinder

### Encuentra dónde entrenar. Entrena lo que te apasiona.

**Busca gimnasios de artes marciales por ubicación, disciplina y horario.**

![Estado](https://img.shields.io/badge/estado-BETA-orange) ![Frontend](https://img.shields.io/badge/frontend-HTML%20%7C%20CSS%20%7C%20JavaScript-ff5c00) ![Backend](https://img.shields.io/badge/backend-Supabase-3ECF8E)

</div>

## 📖 ¿Qué es FightFinder?

FightFinder es una aplicación web que conecta a personas que quieren practicar artes marciales con gimnasios que ofrecen clases compatibles con su disponibilidad.

El proyecto nació de una experiencia personal: encontrar un gimnasio adecuado no consiste únicamente en buscar uno cerca, sino en encontrar **la disciplina correcta, en la zona adecuada y en un horario compatible**.

FightFinder también ofrece a los gimnasios un panel para mantener actualizadas sus fichas y sus clases.

> **Estado del proyecto:** beta en desarrollo. No está listo para producción ni para gestionar datos de gimnasios reales sin completar las medidas pendientes de seguridad y publicación.

## ✨ Funcionalidades

### 🔎 Buscador público

- Búsqueda por **ciudad/zona**, **disciplina** y **franja horaria** (mañana, tarde o noche).
- Resultados reales desde Supabase, limitados a gimnasios marcados como publicados.
- Visualización de nombre, ciudad, disciplina, día y horario de las clases coincidentes.
- Desplazamiento suave hacia los resultados al realizar una búsqueda.
- Tarjetas visuales para explorar disciplinas como Muay Thai, BJJ, MMA, Boxeo, Kickboxing, Judo, Lucha Olímpica y Grappling.

### 🏢 Portal de gimnasios

- Registro e inicio de sesión con **Supabase Auth**.
- Dashboard con comprobación de sesión y cierre de sesión.
- Edición de datos del gimnasio, guardados en **Supabase PostgreSQL**.
- Gestión de clases: disciplina, día, inicio y fin, con intervalos de 30 minutos.
- Alta, consulta y eliminación de clases persistentes en PostgreSQL.
- Comprobación de solapamientos de clases en JavaScript.
- Publicación y retirada de la ficha del buscador público.
- Galería de fotos con subida, previsualización, eliminación y persistencia local en **IndexedDB**.
- Selección de fotografía principal, almacenada localmente.
- Preferencias del dashboard guardadas en el navegador.
- Apartado de ubicación con integración de **Leaflet + Geoapify** en desarrollo.

## 🎨 Identidad visual

FightFinder utiliza una estética deportiva y cinematográfica: negro carbón, naranja quemado y luces cobrizas.

- **Landing:** ilustraciones de striking y grappling.
- **Login:** entrada a un gimnasio antiguo, con iluminación cálida.
- **Dashboard:** interior de gimnasio con sacos, octágono y equipamiento.

Las imágenes de la interfaz han sido creadas para mantener una identidad visual coherente.

**Visual in this file was generated with Microsoft Copilot.**

## 🛠️ Stack tecnológico

| Capa | Tecnología |
|---|---|
| Interfaz | HTML5, CSS3, JavaScript |
| Autenticación | Supabase Auth |
| Base de datos | Supabase PostgreSQL |
| Control de acceso a datos | Row Level Security (RLS) |
| Fotografías de la beta | IndexedDB |
| Preferencias locales | localStorage |
| Mapas en desarrollo | Leaflet + Geoapify |
| Control de versiones | Git y GitHub |

## 🧭 Flujo de uso

**Para alumnos**

1. Acceden a la web pública.
2. Seleccionan ciudad, disciplina y franja horaria.
3. Consultan gimnasios publicados con clases compatibles.

**Para gimnasios**

1. Crean una cuenta e inician sesión.
2. Completan su información desde el dashboard.
3. Registran las clases con días y horas.
4. Publican su gimnasio cuando han completado la información necesaria.
5. Actualizan sus datos y horarios cuando lo necesiten.

## 💻 Ejecutar en local

### Requisitos

- Visual Studio Code o editor equivalente.
- Un servidor web local, por ejemplo **Live Server**.
- Un proyecto de Supabase configurado.
- Una clave de Geoapify si se quiere utilizar el mapa.

### Preparación

```bash
git clone https://github.com/jblonde/FightFinder.git
cd FightFinder
```

1. Configura Supabase con las tablas `gimnasios` y `clases`, sus políticas RLS y la función RPC `buscar_gimnasios_publicos()`.
2. Revisa `supabase-config.js` para utilizar la **URL del proyecto** y su **publishable key**. Nunca utilices una secret key ni `service_role` en el navegador.
3. Para el mapa, crea `geoapify-config.js` a partir del archivo de ejemplo si está incluido en el repositorio, y define la constante `GEOAPIFY_KEY` con tu clave restringida.
4. Abre `index.html` mediante Live Server. Para probar el acceso de gimnasios, utiliza `login.html`.

> **Importante:** el repositorio no incluye automáticamente la configuración ni los datos de tu proyecto Supabase. Para reproducir completamente el backend hacen falta las tablas, restricciones, políticas y función RPC. Las instrucciones anteriores describen los requisitos, no sustituyen unas migraciones SQL versionadas.

### Seguridad de las claves

- `geoapify-config.js` debe permanecer fuera de Git mediante `.gitignore`.
- La clave de Geoapify seguirá siendo visible en las solicitudes del navegador: configura restricciones de origen y límites de uso en el proveedor.
- La **publishable key** de Supabase puede utilizarse en frontend, pero los datos deben protegerse con RLS.
- No subas contraseñas, claves secretas, tokens de servicio ni datos personales de prueba.

## 🗃️ Modelo de datos actual

- **`auth.users`**: cuentas autenticadas por Supabase.
- **`public.gimnasios`**: datos del centro, propietario, estado de publicación y campos de coordenadas preparados.
- **`public.clases`**: clases asociadas a cada gimnasio, con disciplina, día y horas de inicio y fin.
- **`buscar_gimnasios_publicos()`**: función de consulta para mostrar únicamente información pública de gimnasios publicados.

Las políticas RLS restringen la gestión de registros al propietario. La consulta pública se ofrece mediante una función específica, no mediante acceso general a las tablas privadas.

## 🚧 Pendiente antes de producción

- [ ] Completar y verificar el guardado y recuperación de coordenadas desde el mapa Geoapify.
- [ ] Añadir búsqueda por ubicación actual y radio de distancia.
- [ ] Permitir filtros por día y hora exacta.
- [ ] Crear fichas públicas completas y agrupar las clases de un mismo gimnasio.
- [ ] Migrar la galería desde IndexedDB a almacenamiento remoto asociado a cada cuenta, por ejemplo Supabase Storage.
- [ ] Reforzar en PostgreSQL la validación de publicación y los solapamientos de clases.
- [ ] Revisar permisos, privacidad, límites de APIs y autenticación para producción.
- [ ] Reactivar y configurar adecuadamente la confirmación de correo antes del lanzamiento.
- [ ] Añadir migraciones SQL y documentación de despliegue reproducible.
- [ ] Probar accesibilidad, responsive y comportamiento con múltiples gimnasios.

## ⚠️ Limitaciones de la beta

- La búsqueda actual utiliza **ciudad**, no distancia geográfica.
- La cartografía y la ubicación precisa todavía están en desarrollo.
- Las fotografías de IndexedDB **solo existen en el navegador donde se subieron**; aún no son visibles públicamente desde otros dispositivos.
- Algunas validaciones se realizan únicamente en el frontend y deben reforzarse en la base de datos.
- El acceso al dashboard no sustituye a las políticas RLS para proteger los datos.

## 💡 Modelo de negocio previsto

FightFinder es un **buscador especializado**, no una plataforma de venta de clases ni de comparación de precios. La idea de monetización es ofrecer mayor visibilidad a gimnasios que contraten espacios destacados, **identificando claramente los resultados patrocinados**.

---

<div align="center">

**FightFinder · Proyecto personal en fase beta**

Hecho con pasión por las artes marciales. 🥊

</div>
