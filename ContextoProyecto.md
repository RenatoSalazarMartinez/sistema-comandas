============================================================
CONTEXTO MAESTRO — SISTEMA DE GESTIÓN DE COMANDAS
============================================================

OBJETIVO DEL DOCUMENTO
----------------------
Este documento contiene el contexto técnico, funcional y de
desarrollo del proyecto "Sistema de Gestión de Comandas", con
el objetivo de permitir que otra conversación o IA continúe
el desarrollo sin perder las decisiones tomadas previamente.

La IA que reciba este contexto debe respetar las decisiones
aquí establecidas y no modificarlas arbitrariamente.


============================================================
1. OBJETIVO DEL PROYECTO
============================================================

El proyecto consiste en desarrollar un sistema web para la
gestión de comandas y atención de un restaurante/cafetería.

El sistema busca gestionar el proceso:

Cliente consulta menú
→ realiza pedido
→ Mesero registra comanda
→ Sistema envía comanda a cocina
→ Cocinero recibe y prepara
→ Cocinero marca pedido como listo
→ Sistema notifica al Mesero
→ Mesero sirve
→ Cliente finaliza consumo
→ Cajero consulta cuenta
→ registra uno o varios pagos
→ cierra la cuenta.


============================================================
2. STACK TECNOLÓGICO
============================================================

Lenguaje:
- Java 25

Framework:
- Spring Boot 4.1.1

Build:
- Maven

Base de datos:
- PostgreSQL

Dependencias actuales:
- Spring Web / Web MVC
- Spring Data JPA
- PostgreSQL Driver
- Spring Validation
- Spring Security
- Spring WebSocket
- Lombok
- Spring Boot Actuator

Entorno de desarrollo:
- VS Code

Frontend previsto:
- HTML
- CSS
- JavaScript
- Bootstrap 5


============================================================
3. ARQUITECTURA
============================================================

La arquitectura general sigue este esquema:

Frontend
    ↓
REST / WebSocket
    ↓
Spring Boot
    ↓
Controller
    ↓
Service
    ↓
Repository
    ↓
PostgreSQL

Componentes principales del backend:

- controller
- service
- repository
- entity
- dto
- security
- websocket
- config

REST será utilizado para operaciones normales de negocio.

WebSocket será utilizado para comunicación en tiempo real.

Spring Security + JWT + BCrypt serán utilizados para
autenticación y autorización.


============================================================
4. ROLES
============================================================

Los roles definidos son:

- ADMINISTRADOR
- CAJERO
- MESERO
- COCINERO

Cliente es un actor del sistema, pero NO es una entidad
persistente de la base de datos, porque no se requiere almacenar
sus datos personales.


============================================================
5. REQUERIMIENTOS FUNCIONALES PRINCIPALES
============================================================

RF-01:
Consultar menú digital mediante QR sin autenticación.

RF-02:
Administrar categorías y platos.

RF-03:
Gestionar disponibilidad de platos y marcar platos como
agotados/disponibles.

RF-04:
Gestionar y consultar estados de las mesas.

RF-05:
Registrar comandas con platos, cantidades y observaciones.

RF-06:
Enviar la comanda a cocina.

RF-07:
Mostrar nuevas comandas en la pantalla de cocina en tiempo
real.

RF-08:
Gestionar estados de la comanda.

RF-09:
Notificar al mesero cuando el pedido esté listo.

RF-10:
Gestionar cuenta, descuentos y pagos.

RF-11:
Autenticar usuarios y controlar acceso según roles.


============================================================
6. CASOS DE USO PRINCIPALES
============================================================

CU-01 Consultar menú digital
CU-02 Gestionar menú
CU-03 Gestionar disponibilidad de platos
CU-04 Gestionar mesas
CU-05 Registrar comanda
CU-06 Visualizar comandas en cocina
CU-07 Gestionar estado de comanda
CU-08 Gestionar cuenta y cobro
CU-09 Autenticarse en el sistema


============================================================
7. MODELO DE DATOS
============================================================

Entidades:

1. Rol
2. Usuario
3. Categoria
4. Plato
5. Mesa
6. Cuenta
7. Comanda
8. DetalleComanda
9. MetodoPago
10. Pago

Cliente no es entidad.

Comprobante no forma parte de la implementación actual y queda
como posible extensión futura.


============================================================
8. RELACIONES IMPORTANTES
============================================================

ROL 1 ───────── 0..* USUARIO

CATEGORIA 1 ── 0..* PLATO

MESA 1 ──────── 0..* CUENTA

CUENTA 1 ────── 0..* COMANDA

USUARIO 1 ────── 0..* COMANDA
(el usuario debe corresponder al rol MESERO)

COMANDA 1 ───── 1..* DETALLE_COMANDA

PLATO 1 ─────── 0..* DETALLE_COMANDA

CUENTA 1 ────── 0..* PAGO

METODO_PAGO 1 ─ 0..* PAGO


============================================================
9. DECISIONES DE DISEÑO IMPORTANTES
============================================================

1. Cuenta pertenece a Mesa, NO a Comanda.

2. Una Mesa puede tener múltiples Cuentas históricas.

3. Una Mesa solo puede tener una Cuenta ABIERTA al mismo tiempo.

4. Una Cuenta puede agrupar múltiples Comandas.

5. Una Cuenta puede recibir múltiples Pagos.

6. Una Comanda pertenece a una Cuenta y a un Mesero.

7. Comanda NO contiene id_mesa.

La mesa se obtiene mediante:

Comanda
    ↓
Cuenta
    ↓
Mesa

Esto evita duplicar información y mantiene la normalización.

8. Una Comanda debe tener al menos un DetalleComanda.

Esta regla se garantizará en la lógica de aplicación/transacción.

9. DetalleComanda almacena precio_unitario histórico.

10. DetalleComanda NO almacena subtotal.

El subtotal se calcula:

cantidad × precio_unitario

11. Cuenta NO almacena subtotal.

12. Cuenta NO almacena total.

13. Cuenta NO almacena saldo.

14. Cuenta NO almacena monto_pagado acumulado.

Esos valores se calculan a partir de comandas, detalles y pagos.

15. MetodoPago es una tabla catálogo, no un enum persistente.

16. Los estados se representan en PostgreSQL como VARCHAR +
CHECK.

17. Las imágenes de los platos se almacenan externamente;
PostgreSQL guarda solamente una ruta o URL.


============================================================
10. MODELO FÍSICO POSTGRESQL
============================================================

Se utiliza:

BIGINT GENERATED ALWAYS AS IDENTITY

para las claves primarias.

Tipos principales:

BIGINT
VARCHAR
NUMERIC(10,2)
BOOLEAN
TIMESTAMPTZ
INTEGER

Las relaciones utilizan claves foráneas.

Convención de nombres deseada:

PK:
pk_<tabla>

UK:
uk_<tabla>_<campo>

FK:
fk_<tabla>_<tabla_referenciada>


============================================================
11. REGLA ESPECIAL DE CUENTA ABIERTA
============================================================

Solo puede existir una Cuenta ABIERTA por Mesa.

Regla física prevista:

CREATE UNIQUE INDEX ux_cuenta_mesa_abierta
ON cuenta (id_mesa)
WHERE estado = 'ABIERTA';

Esta regla NO se está implementando todavía mediante una simple
anotación JPA.


============================================================
12. ENTIDADES YA IMPLEMENTADAS
============================================================

Hasta el momento existen:

Rol.java
Usuario.java
Categoria.java
Plato.java
EstadoMesa.java
Mesa.java
EstadoCuenta.java
Cuenta.java

Paquetes:

com.comandas.sistema_comandas.entity


============================================================
13. ESTRUCTURA ACTUAL DE ENTIDADES
============================================================

Rol.java

- idRol : Long
- nombre : String
- descripcion : String

Usuario.java

- idUsuario : Long
- nombre : String
- apellido : String
- usuario : String
- password : String
- activo : Boolean
- rol : Rol

Relacion:

Usuario → Rol = @ManyToOne


Categoria.java

- idCategoria : Long
- nombre : String
- descripcion : String
- activo : Boolean


Plato.java

- idPlato : Long
- nombre : String
- descripcion : String
- precio : BigDecimal
- imagen : String
- disponible : Boolean
- activo : Boolean
- categoria : Categoria

Relacion:

Plato → Categoria = @ManyToOne


EstadoMesa.java

Valores:

LIBRE
OCUPADA
ESPERANDO_COMIDA
SERVIDA


Mesa.java

- idMesa : Long
- numero : Integer
- capacidad : Integer
- estado : EstadoMesa


EstadoCuenta.java

Valores:

ABIERTA
CERRADA


Cuenta.java

- idCuenta : Long
- mesa : Mesa
- fechaApertura : OffsetDateTime
- fechaCierre : OffsetDateTime
- descuento : BigDecimal
- estado : EstadoCuenta

Relacion:

Cuenta → Mesa = @ManyToOne


============================================================
14. ANOTACIONES JPA UTILIZADAS
============================================================

@Entity
Indica que la clase representa una entidad persistente.

@Table
Indica el nombre de la tabla y permite declarar restricciones
como UNIQUE.

@Id
Indica la clave primaria.

@GeneratedValue(strategy = GenerationType.IDENTITY)
Permite generación automática del ID mediante identidad de BD.

@Column
Permite especificar nombre, nullable, unique, length,
precision y scale.

@ManyToOne
Representa muchos registros relacionados con un solo registro.

@JoinColumn
Representa la columna FK.

@ForeignKey
Permite establecer un nombre explícito para la constraint FK.

@Enumerated(EnumType.STRING)
Guarda el valor textual del enum y NO su posición ordinal.


============================================================
15. LOMBOK
============================================================

Se utiliza:

@Getter
@Setter
@NoArgsConstructor

No utilizar @Data automáticamente en todas las entidades JPA.

El objetivo es evitar código repetitivo sin perder control sobre
equals(), hashCode() y relaciones.


============================================================
16. CONFIGURACIÓN ACTUAL
============================================================

application.properties tiene actualmente:

spring.application.name=sistema-comandas

spring.datasource.url=jdbc:postgresql://localhost:5432/sistema_comandas

spring.datasource.username=postgres

spring.datasource.password=

spring.jpa.hibernate.ddl-auto=update

La contraseña no debe compartirse con ninguna IA.

La aplicación Spring Boot ya consiguió conectarse correctamente
con PostgreSQL.


============================================================
17. ESTADO DEL PROYECTO
============================================================

COMPLETADO:

- Análisis del problema
- Justificación
- Objetivos
- Alcance
- Limitaciones
- Lean Canvas
- Actores
- Procesos
- Requerimientos funcionales
- Requerimientos no funcionales
- Casos de uso
- Especificaciones de casos de uso
- Diagrama de clases
- Diagramas de secuencia
- Diagramas de actividades
- Modelo conceptual
- Modelo lógico
- Modelo físico
- Diccionario de datos
- Arquitectura general
- Backend Spring Boot
- API REST (diseñada)
- WebSockets (diseñados)
- Seguridad JWT (diseñada)
- Proyecto Spring Boot creado
- Java 25 configurado
- Maven funcionando
- PostgreSQL conectado
- Entidades Rol y Usuario
- Entidades Categoria y Plato
- Entidades Mesa y Cuenta
- Relaciones JPA básicas verificadas


PENDIENTE:

- Comanda
- DetalleComanda
- MetodoPago
- Pago
- Repositories
- Services
- Controllers
- DTO
- API REST funcional
- Spring Security
- JWT
- BCrypt
- WebSocket real
- Frontend
- Pruebas
- Validaciones completas
- Reglas de negocio completas
- Esquema SQL/migraciones definitivo


============================================================
18. ORDEN DE IMPLEMENTACIÓN
============================================================

Continuar preferentemente en este orden:

BLOQUE 1:
Rol
Usuario

BLOQUE 2:
Categoria
Plato

BLOQUE 3:
EstadoMesa
Mesa
EstadoCuenta
Cuenta

BLOQUE 4:
EstadoComanda
Comanda
DetalleComanda

BLOQUE 5:
MetodoPago
Pago

Después:

Repositories
    ↓
Services
    ↓
DTO
    ↓
Controllers / REST
    ↓
Validaciones
    ↓
Seguridad JWT + BCrypt
    ↓
WebSocket
    ↓
Frontend
    ↓
Pruebas


============================================================
19. ÚLTIMO PUNTO EXACTO
============================================================

El proyecto ya arranca correctamente desde VS Code.

La conexión:

Spring Boot
    ↓
PostgreSQL
    ↓
sistema_comandas

ya fue comprobada.

Las entidades Rol, Usuario, Categoria y Plato fueron creadas
y compiladas correctamente.

Después se implementó el bloque Mesa y Cuenta con:

EstadoMesa
Mesa
EstadoCuenta
Cuenta

El siguiente bloque debe ser:

EstadoComanda
Comanda
DetalleComanda

La implementación debe continuar paso a paso y explicando cada
decisión antes de avanzar.


============================================================
20. REGLAS PARA LA IA QUE CONTINÚE
============================================================

1. Trabajar paso a paso.

2. No generar todas las clases de una sola vez.

3. Explicar qué hace cada anotación y por qué se utiliza.

4. No modificar el modelo de datos sin explicar primero la razón.

5. No introducir entidades que no estén en el diseño.

6. No agregar atributos simplemente porque parezcan útiles.

7. Mantener PostgreSQL como SGBD oficial.

8. Mantener normalización hasta 3FN.

9. Mantener consistencia entre:
   Requerimientos
   → Casos de uso
   → UML
   → Modelo de datos
   → Arquitectura
   → Código

10. Diferenciar siempre:
    - regla de base de datos
    - regla JPA
    - regla de negocio
    - validación de entrada

11. Probar cada bloque antes de continuar.

12. No compartir ni solicitar contraseñas reales.

13. Cuando exista una posible mejora arquitectónica, explicarla
    antes de modificar el diseño.

14. El estudiante quiere comprender el código, no solamente copiarlo.

15. La IA debe actuar como profesor/tutor técnico y explicar
    progresivamente el proyecto.


============================================================
21. OBJETIVO DE LA CONTINUIDAD
============================================================

La siguiente IA debe leer este documento antes de programar y
confirmar qué entiende del estado actual.

No debe comenzar directamente creando código nuevo sin antes
identificar:

- qué está implementado;
- qué falta;
- cuál es el siguiente bloque;
- qué decisiones de diseño debe respetar.

Siguiente bloque esperado:

EstadoComanda
Comanda
DetalleComanda