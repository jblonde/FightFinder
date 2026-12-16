# 🥊 FightFinder

**Encuentra dónde entrenar, según tu ubicación, disciplina y horario.**

FightFinder es una aplicación web en desarrollo que conecta a personas interesadas en las artes marciales con gimnasios que ofrecen clases compatibles con sus preferencias. Nació de una experiencia personal: encontrar un gimnasio puede ser complicado cuando hay que cuadrar disciplina, zona y disponibilidad.

> **Estado:** beta en desarrollo. Algunas funcionalidades siguen siendo prototipos y la plataforma aún no está preparada para producción.

## ✨ Funcionalidades implementadas

### Para quienes buscan gimnasio
- Buscador por **ciudad, disciplina y franja horaria** (mañana, tarde o noche).
- Resultados obtenidos desde **Supabase**, limitados a gimnasios publicados.
- Visualización de disciplina, día y horario real de las clases.
- Desplazamiento automático hacia los resultados de búsqueda.
- Tarjetas informativas de disciplinas y diseño adaptable en evolución.

### Para gimnasios
- Registro e inicio de sesión mediante **Supabase Auth**.
- Acceso al dashboard con comprobación de autenticación y cierre de sesión.
- Edición de información del gimnasio en **PostgreSQL**.
- Alta, consulta y eliminación de clases, con horarios en intervalos de 30 minutos.
- Comprobación de solapamientos de clases en el frontend.
- Publicación y retirada del gimnasio del buscador público.
- Galería con carga, vista previa y eliminación de fotografías mediante **IndexedDB**.
- Selección de fotografía principal, guardada localmente.
- Preferencias del dashboard guardadas en el navegador.

## 🛠️ Tecnologías

- **HTML5, CSS3 y JavaScript** sin framework de frontend.
- **Supabase Auth** para autenticación.
- **Supabase PostgreSQL** para información de gimnasios y clases.
- **Row Level Security (RLS)** para restringir operaciones a los propietarios.
- **IndexedDB** para almacenar fotografías localmente durante la beta.
- **localStorage** para preferencias y algunos datos locales del prototipo.

## 🔎 Cómo funciona

1. Un gimnasio crea una cuenta y accede a su panel.
2. Completa sus datos y registra las clases con disciplina, día y horas de inicio y fin.
3. Publica su ficha cuando dispone de información y clases.
4. Un visitante busca por ciudad, disciplina y franja horaria.
5. FightFinder consulta los registros públicos y muestra las clases compatibles.

## 💻 Desarrollo local

1. Clona este repositorio.
2. Abre la carpeta en **Visual Studio Code**.
3. Configura un proyecto de Supabase con las tablas `gimnasios` y `clases`, sus políticas RLS y la función pública `buscar_gimnasios_publicos()`.
4. Configura `supabase-config.js` con la URL del proyecto y una **publishable key** de Supabase. **Nunca incluyas claves secretas o `service_role` en el frontend.**
5. Ejecuta `index.html` mediante un servidor local, por ejemplo **Live Server**.

> La configuración de Supabase y el esquema SQL todavía no están empaquetados como migraciones reproducibles en este README. La aplicación no funcionará completamente con solo clonar el repositorio sin preparar el backend.

## 🗺️ Próximos pasos

- [ ] Ubicación precisa de gimnasios y búsqueda por distancia.
- [ ] Integrar un mapa interactivo con un proveedor adecuado.

- [ ] Revisar seguridad, permisos y experiencia móvil antes del lanzamiento.

## ⚠️ Limitaciones actuales

- La ubicación se filtra por **ciudad**, no por proximidad geográfica.
- El mapa está pendiente de integración.
- Las fotografías de la beta se almacenan **en el navegador**, no en Supabase Storage.
- Las reglas de solapamiento y parte de las comprobaciones de publicación se realizan en el frontend; deben reforzarse en el servidor para producción.
- La configuración de confirmación de correo usada durante las pruebas debe revisarse y habilitarse de forma adecuada antes del lanzamiento.

## 💡 Modelo de negocio

FightFinder busca facilitar el descubrimiento de gimnasios, **sin vender clases ni comparar presupuestos**. El modelo previsto contempla dar mayor visibilidad a gimnasios patrocinados, identificando claramente los resultados promocionados.

---

**FightFinder** · Proyecto personal en desarrollo.
