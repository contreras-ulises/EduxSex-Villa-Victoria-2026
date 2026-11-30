# Conectar EducSex con Supabase

## 1. Credenciales del proyecto

El archivo `supabase-config.js` ya contiene la URL del proyecto EducSex y la clave pública Publishable que proporcionó el propietario del proyecto. Esta clave está diseñada para uso desde el navegador. No agregues claves `sb_secret` ni `service_role` al frontend.

## 2. Crear las tablas y políticas

1. Abre el proyecto EducSex en Supabase.
2. En el menú lateral entra a **SQL Editor**.
3. Selecciona **New query**.
4. Abre `supabase/schema.sql` de esta carpeta, copia todo el contenido y pégalo en el editor.
5. Pulsa **Run** y espera el resultado. Si aparece un error, detente y revisa el mensaje; no continúes con un esquema aplicado a medias.

El esquema crea perfiles, roles, resultados de cuestionarios, recursos educativos, mitos, centros de salud y estadísticas, además de habilitar RLS y políticas de acceso.

## 3. Configurar Authentication

En Supabase abre **Authentication > URL Configuration**. Agrega la dirección exacta donde se publicará EducSex en **Site URL** y en **Redirect URLs**. Para pruebas locales con el servidor incluido agrega `http://127.0.0.1:5000/**`.

Para pruebas iniciales, puedes dejar activa la confirmación por correo. Al registrarte, revisa tu bandeja de entrada y confirma la cuenta antes de iniciar sesión.

## 4. Crear la primera cuenta administradora

1. Abre EducSex desde un servidor web (no abras `index.html` directamente como archivo local).
2. Pulsa **Acceder** y crea tu cuenta con tu correo.
3. Confirma el correo si Supabase lo solicita e inicia sesión una vez.
4. En Supabase entra a **Authentication > Users** y copia el UUID de esa cuenta.
5. En **SQL Editor** ejecuta esta instrucción, sustituyendo el texto por el UUID real:

```sql
update public.profiles
set role = 'admin', updated_at = now()
where id = 'PEGA_AQUI_EL_UUID_DE_TU_CUENTA';
```

6. Cierra sesión en EducSex e inicia sesión nuevamente. Debe aparecer el panel de administrador.

No existe una cuenta admin universal ni se asigna el rol por correo automáticamente. Así se evita que cualquier visitante pueda convertirse en administrador.

## 5. Roles y seguridad

- **Visitante:** consulta los contenidos públicos y usa el chat local anónimo.
- **Usuario:** puede consultar su perfil y guardar/ver únicamente sus propios resultados de evaluaciones.
- **Administrador:** puede consultar los perfiles y administrar los roles y contenidos permitidos por las políticas RLS.

Las contraseñas son administradas por Supabase Auth; EducSex no las almacena en sus propias tablas. El chat anónimo no guarda conversaciones en Supabase.

## 6. Prueba de conexión

- Registra una cuenta de prueba y confirma el correo si está habilitado.
- Inicia sesión y comprueba que aparece el panel de usuario.
- Completa el cuestionario; con sesión iniciada, el resultado debe guardarse en `public.quiz_attempts`.
- Asigna el rol admin únicamente a tu cuenta mediante el paso 4 y vuelve a iniciar sesión.
- Comprueba que el panel administrativo solo aparece para esa cuenta.

Si el navegador muestra un error, revisa la consola del navegador y **Supabase > Logs > API/Auth**. No publiques capturas que muestren contraseñas, tokens ni claves secretas.
