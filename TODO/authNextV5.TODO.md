# **I fixed Next Auth!!! Credentials Login with Database Strategy - Next Auth - Auth Js - Next Js** 
https://www.youtube.com/watch?v=rZ-WNsxu17s

[o] cambiar el credentials a true

 ver que es lo retorna blueweeb de, si es tan grande como lo que yo retorno 
https://www.twitch.tv/videos/2354986346?filter=all&sort=time
https://www.twitch.tv/videos/2355957785?filter=all&sort=time

ver denuevo los 2 videos de tiwcht?, seguir la documentacion?

## Auth V5 
**OAuth** 

   - [x] installacion y configuracion npm install next-auth@beta
**Google**
  - [x] Crear credenciales de acceso a aplicaciones 
    - [x] Orígenes autorizados de JavaScript http://localhost:3000
    - [x] URI de redireccionamiento autorizados http://localhost:3000/api/auth/callback/google
   - [x] enviroment variable mandatory AUTH_SECRET
   - [x] Configure:reate the Auth.js config file and object
     - [x] auth.ts, add Oauth provider 
     - [x] api/route.ts, midlleware.ts 
  - [x] add a signin button 
  - [x] actualizacion versin de next-atuh
**Ruta protegida**
  - [x] crear carpeta entreparentesis ()
  - [X] AGREGAR links para comodidad
  - [x] usar el authmétodo como contenedor  
  - [x] corregir nombe del archivo middleware

## base de datos 
 en el ejemplo de next aut esta usando jwt , y yo quiero usar db sesion?
tengo que retornar un user, y podria usar el api de nestjs

- en el login, envio correo y clave, y hay me envian el jwt 
- para todo lo que es nest podria hacer un api que se valla construyendo un agents
- usando un palabra secreta para nestjs, la idea, enviar desde next la firma de nestjs y nunca esponerla y en la sesion usa otra
- podria seguir usando la estrategia de base de datos, y solo usar un api para nestjs, sesion y backend separados, por un agente
**dejar el estrategy kwt, y tener diferentes firmas, con database, no funciona credentiasl**
- hacer el api al volver
__Modifica getCats para Obtener los cats desde una API Protegida__
En lugar de leer el JWT desde session.user.jwt, el cliente debe hacer una solicitud al backend de Next.js (/api/protected) y que ese endpoint consiga los cats, y firme el jwt con la palabra nestjs.
    - [✔] instalar las dependencias de jsonwebtoken
- [✔] _Verificar si el api sirve para todas las rutas o usar [...slug]_
- [x] pordria agregar como mi cats api, o hacer que se puedan hacer varios tipos de consuulta con un formulario o select options, de las cosas que se pueden hacer con el api, o solo mi cats
  -[o] despues hacerlo bien mostrando los gatos bonitos, botones, de traer, y buscar por id  

-[] la verificacion de token del enviar email, ya no deberia funcionar,ya que estoy usando jwt strategy


## crear un api auxiliar para obtener jwt en el cliente <!-- se esta firmando y creando el jwt -->
  - [✔] un client server o server action u otro 
      - [] guiarme por probando\helpers\example-next-auth-v5>

## . verificacion de email (magic Link)
 [✔] implementar la logica de envio de correo archivo nexauthconfigResend , en el que se llame a   await sendEmailVerification(user.email, token);
  y en email.ts usar el api de resend

## nest debera compartir la misma clave secreta con la que se firma en nextjs
[✔]


## agregar zod
## 1. agregar lo de zod y el formulario de sdchn
**Estimado:** 10-15 minutos  
**Tareas:**
- [✔] Instalar e integrar una librería para validar DTO schema en frontend (por ejemplo, zod).
- [] Modificar el proceso de registro para validar de forma segura utilizando.

**Commit sugerido:**  
`chore(auth): agregar zod y form sdchn de bibliotecas`

# MANEJO DE SESION CON DATABASE
 tenia probablemente que traer la session desde neon la tabla session y pasarla a asyn session para y paraque me aparesca en el frontend , quizas

 https://console.neon.tech/app/projects/frosty-bonus-66872651/branches/br-aged-field-a5qq66pt/tables?database=nextjs_neon



<!-- autjs, espera una conexion directa a una base de datos por lo cual deberia entregarle eso, y nestjs, si lo nececita, deberia tener otra conexion a esa base de datos, la parte de autenticacion, se manejaria, compartiendo, la palabra secreta de jwt -->
<!-- pasarlo por nestjs, seria redundante, seguramente cada uno su string de conexion -->