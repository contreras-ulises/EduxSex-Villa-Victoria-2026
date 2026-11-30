# EducSex Villa Victoria — versión integrada

> **Conexión Supabase:** sigue los pasos de `CONFIGURAR_SUPABASE.md`. La configuración pública del proyecto ya está en `supabase-config.js`; todavía debes ejecutar `supabase/schema.sql` y configurar las URLs de Authentication.

## Qué incluye
- Se conserva la estructura, los estilos, los colores y los recursos visuales originales.
- La imagen `assets/mascota-educsex.jpg` se conserva sin modificar.
- CecyAyudando funciona en el navegador con un catálogo local de orientación educativa. No llama a Gemini, no requiere API key y no envía el texto del chat a Supabase.
- Acceso/registro mediante Supabase Auth.
- Panel diferenciado por rol `user` / `admin`.
- Registro de resultados del cuestionario para usuarios autenticados.
- SQL con perfiles, roles, evaluaciones, recursos, mitos, centros de salud, estadísticas y políticas RLS.
- Sección estadística ampliada: indicadores, interpretación, variables socioeconómicas y geográficas, impacto en el proyecto de vida, prevención y bibliografía institucional, todo dentro de EducSex.
- Los 14 derechos sexuales y reproductivos explicados individualmente.
- Guía ampliada de métodos anticonceptivos, ocho mitos y realidades y cuestionario de ocho preguntas con retroalimentación.
- CecyAyudando amplía su catálogo local de respuestas sobre anticoncepción, menstruación, embarazo, ITS, consentimiento, relaciones respetuosas y atención adolescente.

## Iniciar la página
1. Instala Python 3.9 o superior.
2. Abre una terminal dentro de esta carpeta.
3. Ejecuta `python server.py`.
4. Abre `http://127.0.0.1:5000`.

No es necesario instalar paquetes Python.

## Configurar Supabase
1. Crea un proyecto en Supabase.
2. Abre `supabase/schema.sql` y ejecuta todo su contenido en SQL Editor.
3. En Project Settings > API, copia Project URL y la clave `anon` / `publishable` (nunca `service_role`).
4. Pega esos dos valores en `supabase-config.js`.
5. En Authentication > URL Configuration, agrega la URL de tu sitio a Site URL y Redirect URLs. Para pruebas locales agrega `http://127.0.0.1:5000/**`.
6. Abre la web, pulsa Acceder y crea tu cuenta. Si la confirmación por correo está activa, confirma el correo antes de iniciar sesión.

## Convertir tu cuenta en administradora
Supabase no permite crear de forma segura una cuenta administradora universal solo con SQL sin conocer primero el usuario que debe recibir ese permiso. Primero crea y confirma tu cuenta en la web. Después, en Supabase > Authentication > Users, copia el UUID de esa cuenta. En SQL Editor ejecuta, reemplazando el UUID:

```sql
update public.profiles
set role = 'admin'
where id = 'PEGA_AQUI_EL_UUID_DE_TU_CUENTA';
```

Cierra sesión y vuelve a entrar. El panel mostrará la sección de administración. No cambies el rol desde el navegador. No compartas la clave `service_role`.

## Qué hace cada rol
- Visitante: puede consultar los módulos públicos, usar el chatbot local, revisar mitos, información y centros.
- Usuario autenticado: además puede guardar y consultar sus propios resultados de cuestionarios.
- Administrador: tiene acceso de lectura administrativa al conteo de cuentas y permisos RLS para gestionar registros en las tablas de contenido desde Supabase Table Editor. El proyecto no expone una consola SQL ni permite que el admin del sitio vea contraseñas.

## Datos y fuentes
La página enlaza:
- INEGI — Estadística de Nacimientos Registrados: https://www.inegi.org.mx/sistemas/olap/Proyectos/bd/continuas/natalidad/nacimientos.asp
- CONAPO — Tasa Específica de Fecundidad Adolescente por Municipio 2023: https://www.gob.mx/conapo/documentos/tasa-especifica-de-fecundidad-adolescente-por-municipio-2023
- Secretaría de Salud: https://www.gob.mx/salud
- IMSS-Bienestar: https://www.imssbienestar.gob.mx/
- OMS: https://www.who.int/es/health-topics/sexual-health

Importante: el proyecto no inventa una cifra de Villa Victoria. La base CONAPO 2023 y los tabulados de INEGI permiten consultar el municipio; verifica el año, grupo de edad y metodología antes de publicar un número. Las tasas municipales deben distinguirse de los porcentajes estatales/nacionales.

## Alcance honesto del chatbot
CecyAyudando funciona localmente sin Gemini, sin API key y sin transmitir el contenido del chat a un proveedor de IA. Su catálogo de orientación se amplió con respuestas educativas por tema. No es un modelo generativo y no puede garantizar una respuesta completa a cualquier pregunta libre; si no reconoce una consulta, pide aclararla en vez de inventar. No sustituye a personal sanitario.

## Privacidad y seguridad
- El chat no se guarda ni se transmite a servicios de IA.
- Supabase almacena correo gestionado por Auth, perfil básico y resultados de cuestionarios.
- Las tablas tienen Row Level Security (RLS).
- No incluyas datos personales o historias clínicas en el chat.
- La clave `anon` es pública y está protegida por RLS; la `service_role` es secreta y jamás debe ponerse en HTML/JavaScript.
- Activa confirmación de correo y políticas de contraseña en Supabase.

## Pruebas recomendadas antes de publicar
- Abrir la página sin configurar Supabase: módulos públicos y chat local deben funcionar.
- Configurar Supabase: registro, confirmación de correo, login y logout.
- Crear un usuario normal: solo debe ver sus resultados.
- Asignar rol admin manualmente: debe aparecer el panel admin.
- Completar el quiz con una sesión iniciada: debe guardarse un resultado.
- Probar desde otro usuario: no debe poder leer los resultados ajenos.
- Verificar que los enlaces de instituciones y centros sigan vigentes.


## Contenido y fuentes de salud
El contenido educativo diferencia información general de cifras municipales. INEGI publica variables de nacimientos registrados como edad de la madre, municipio de residencia habitual, área urbana/rural, escolaridad y condición de actividad económica. CONAPO publicó la TEFA municipal 2023 con metodología y bases descargables. No se incluyeron valores numéricos de Villa Victoria sin verificar el registro municipal correspondiente.


## Integración de Supabase (actualizada)

- Registro e inicio de sesión mediante Supabase Auth.
- Perfil y rol consultados desde `public.profiles`.
- Historial privado de evaluaciones en `public.quiz_attempts`.
- Lectura pública de recursos, mitos, centros de salud y estadísticas publicadas.
- Panel de administración para crear, editar y eliminar recursos, mitos, centros y estadísticas; la base de datos aplica los permisos mediante RLS.
- Gestión de roles de cuentas desde el panel de administración.

La clave `sb_publishable` del archivo `supabase-config.js` es una clave pública de cliente. Nunca agregues una clave `sb_secret` o `service_role` a archivos del navegador. Para que el panel de administración aparezca, primero registra tu cuenta y asígnale el rol `admin` desde SQL Editor siguiendo `CONFIGURAR_SUPABASE.md`.

**Pruebas pendientes en el proyecto real:** iniciar sesión con una cuenta confirmada, promover una cuenta a `admin`, comprobar lectura y escritura de cada módulo y probar permisos desde una cuenta normal. Estas pruebas requieren acceder a tu proyecto Supabase y no se pueden certificar únicamente desde el ZIP.
