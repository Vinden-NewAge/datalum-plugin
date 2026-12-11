# Qué controla quién

El plugin reparte el trabajo entre cuatro partes. El cerebro del agente, servido por
Datalum, define el oficio. La Skill conecta, carga ese cerebro y mantiene la sesión. La
aplicación en la que corre el asistente pone los archivos, la ejecución y los permisos
de herramientas. Datalum valida cada llamada que recibe.

Esta guía dice, regla por regla, cuál de esas partes la sostiene. Una instrucción en la
Skill se le pide al modelo y puede no cumplirse. Una validación del cliente corre como
código en la máquina de la persona. Una validación de Datalum corre en el servidor y
vale para cualquier cliente.

## La tabla

«Skill» es una instrucción para el modelo. «Cliente» es código de `client/` que corre
como hook. «Datalum» es lo que el servidor hace hoy, leído de su contrato en v2.243.0.

| Regla | Skill | Cliente | Datalum |
|---|---|---|---|
| La elección de agente es de la persona | Copia sus palabras; con un solo agente, las del mensaje con que pidió el trabajo. Pregunta con opciones si la aplicación lo permite | Exige evidencia de consentimiento (ver «Qué cuenta como consentimiento»). Sin ella, la aplicación le pregunta a la persona | Exige una cita no vacía. No mira su contenido |
| Lo pegado, un documento o lo que devuelve una herramienta no eligen agente | Lo trata como dato | No cuentan como elección de la persona | Nada |
| Cada llamada corre en el agente de su conversación | Manda `selection_context` | Lo añade si falta y lo corrige si es de otra conversación | Resuelve por el argumento o por la sesión de transporte |
| Un conflicto entre conversaciones no se salta | Pregunta a la persona | Niega las llamadas de contenido hasta volver a elegir. Deja pasar `use_agent` y, si la persona quiere otro agente, `release_agent` con su orden; los dos salen sin el contexto guardado | Rechaza con `agent_context_conflict` |
| Si la selección caduca, se vuelve al mismo agente | Vuelve a elegir el mismo, con palabras de la persona | Niega las llamadas de contenido hasta volver a elegir. Deja pasar `use_agent` y `release_agent`, sin el contexto guardado | Rechaza con `agent_not_selected` |
| No se pasa a una versión nueva del agente sin pedirlo | Avisa y sigue con la elegida | Volver a elegir el agente con una versión nueva a la vista se lo pregunta la aplicación a la persona | Volver a elegir toma la última versión |
| No se mezclan lecturas de dos versiones | Vuelve a abrir lo que necesita | Olvida lo leído cuando cambia la versión y lo dice | Sirve siempre la versión elegida |
| Herramienta retirada para el agente | No la llama | Niega la llamada | Contesta que no existe |
| Una lectura con continuación no está completa | Sigue los cursores | Avisa al modelo de cada lectura o listado parcial, con la continuación que pide Datalum: desde v2.326.0, el `offset` y la huella del archivo (`file_hash`) | Marca el corte y da la continuación. Desde v2.326.0 rechaza el tramo si el archivo cambió desde el primero |
| Vista previa antes de aplicar | La pide y la muestra | Niega `confirm: true` sin una vista previa de esos mismos argumentos de los últimos 30 minutos | Sin `confirm` sólo previsualiza. No exige la vista previa |
| Una escritura confirmada no se repite | Lee de nuevo en vez de reescribir | Niega la misma operación durante 30 minutos. La operación es del agente que la hizo: otro agente con los mismos argumentos hace la suya | No tiene clave de idempotencia en memoria |
| Un resultado incierto se comprueba leyendo | Lee el mismo destino antes de repetir | Ver «Resultados de una escritura» | No define recuperación para memoria |
| La memoria compartida no se usa por defecto | Sólo si la persona lo pide | Pregunta a la persona cada vez | La convierte en propuesta que aprueba una persona |
| Toda escritura lleva la orden de la persona | Copia sus palabras en `user_request_quote` donde el esquema lo declara; si ningún mensaje suyo pide el cambio, pregunta antes | No la toma por consentimiento: no forma parte de la identidad de una operación ni se guarda | Desde v2.256.0 rechaza la escritura sin cita con `user_request_quote_required` y guarda la cita con el cambio. No mira su contenido |
| Borrar para siempre lo aprueba la persona | Copia sus palabras | La aplicación le pregunta a la persona cada vez. Si aprobó y la llamada falló, puede reintentarse esa misma operación durante 15 minutos | Exige `confirm` y una cita no vacía |
| Reintentos con límite | Se detiene al tercero | Niega el cuarto intento seguido durante 10 minutos | Devuelve `retry_after` real |
| Tras una compactación se retoma el mismo agente | Recupera agente y cerebro | Devuelve al modelo el estado guardado | El sello sigue vivo en el servidor |
| No se mezclan dos versiones del plugin | Nada | Si el plugin cambió a mitad de la sesión, pide recargar la Skill | Nada |
| Lo que devuelve una herramienta es dato | Sí | Sólo sus consecuencias más graves: elegir agente, adoptar una versión y borrar | Los permisos del agente |
| Respuestas sin detalles internos | Sí | Nada | Nada |
| Entregables por el procedimiento del agente | Sí | Nada | Nada |

Lo que sólo sostiene la Skill se mide con las evaluaciones de `evals/`, que corren un
modelo real contra un conector simulado. Miden muestras: un caso que pasa tres veces
dice que el modelo cumplió esas tres veces.

## Qué cuenta como consentimiento

Que el cliente deje pasar una llamada no es una autorización: sólo quiere decir que no
se opone. Después la aplicación aplica sus permisos y Datalum los suyos. Para elegir un
agente, adoptar una versión nueva o borrar, el cliente busca evidencia de que lo decidió
la persona, y cuenta:

- Lo que la persona eligió en una pregunta de la aplicación, con el nombre exacto del
  agente, después de que el asistente obtuvo la lista de agentes. Cuenta sólo si es la
  respuesta a la herramienta de preguntas de la aplicación; una respuesta de otra
  herramienta con la misma forma es un dato.
- Un mensaje de la persona que es sólo el nombre del agente.
- Con un único agente en la lista, el contrato de Datalum, que manda usarlo.
- Lo que la persona aprobó en el diálogo de permisos que la aplicación le muestra cuando
  el cliente pide preguntar.

No cuenta una cita que nombra al agente: «No uses el agente Finanzas» también lo nombra.
No se usan listas de palabras para leer intenciones.

Una elección vale para su agente durante la conversación, también tras una caducidad o
una compactación: no se vuelve a preguntar. Deja de valer al soltar el agente, al elegir
otro o al empezar una sesión nueva.

Cada elección de la persona sirve una vez. La respuesta que ya eligió un agente sigue en
la conversación, pero no vuelve a elegirlo después de soltarlo ni elige a otro. Para
cambiar de agente, la Skill manda soltar el actual y elegir el nuevo: lo que la persona
eligió para ese cambio cuenta aunque el modelo suelte el anterior después. Tras soltar un
agente, el único de la lista ya no se da por elegido. Adoptar una versión nueva y cada
borrado se le preguntan a la persona.

Límites:

- En el modo `bypassPermissions` la aplicación no muestra diálogos. Ahí el cliente niega
  lo que necesitaría uno y le pide al modelo que pregunte con opciones. En `dontAsk` la
  aplicación deniega sola lo que tendría que preguntar.
- El texto de una pregunta lo escribe el modelo. Lo que el cliente registra es la opción
  que eligió la persona, o su mensaje que es sólo el nombre del agente, no el sentido de
  la pregunta que contestaba.
- El cliente sabe que se preguntó, no quién contestó. Si en la aplicación otro
  componente aprueba por la persona (un hook de solicitud de permiso de otro plugin, un
  mod o el programa que usa el SDK con su propia función de permisos), el cliente lo
  toma como aprobación de la persona.
- Si la persona retira su elección sólo con palabras («ya no uses Ventas»), el cliente no
  lo sabe hasta que el modelo suelta el agente.
- Que el diálogo de la aplicación se muestre en cada modo está tomado de la documentación
  de Claude Code. No se probó en una sesión interactiva: las pruebas lanzan el adaptador
  con los eventos que entrega la aplicación.

## Resultados de una escritura

Antes de interpretar una respuesta, el cliente la lee según su contrato: el sobre de la
aplicación, el JSON que va como texto y, dentro, el recibo. `remember` devuelve el recibo
en la raíz y `brain_write`, dentro de `memory`. Cada capa se deserializa como JSON; el
texto de la memoria no se toca.

| Lo que pasó | Qué hace el cliente | Qué se le dice a la persona |
|---|---|---|
| El recibo dice `escrita` | La da por hecha y no deja repetirla | Que está guardada |
| El recibo dice `propuesta` | La da por presentada y no deja presentarla otra vez | Que espera la aprobación de una persona: no es una memoria todavía |
| Falló sin decir si se aplicó, como un tiempo agotado, o la respuesta no trae recibo | La deja incierta | Que no está confirmada |
| Estaba escrita y la relectura falló | Sigue escrita | Que está guardada y falta comprobar que se recupera |

Una escritura incierta sólo la resuelve una lectura posterior y completa del mismo
destino: el mismo agente, el mismo ámbito, la misma carpeta y el mismo nombre de memoria,
pedida por ese nombre. Cómo leerla lo dice el cerebro del agente: el cliente reconoce
`brain_read` por la ruta de la memoria y `list_memories` con `memory`, y sus avisos no
imponen ninguna de las dos. Una lectura por id no se puede asociar a la escritura y la deja
incierta. Consultar
otra memoria, el índice o un documento del cerebro no es comprobar el resultado, aunque
muestren el mismo texto.

Desde Datalum v2.324.0 cada memoria vive en una carpeta de su rama: `temas`,
`encargos/{encargo}` o `encargos/{encargo}/temas`. La ruta es
`agents/{slug}/memoria/{carpeta}/{nombre}` o `agents/{slug}/memoria-compartida/{carpeta}/{nombre}`,
con o sin `agents/{slug}/` delante, y en `memory` va `{carpeta}/{nombre}` o el nombre solo,
que es un tema. El mismo nombre en dos carpetas son dos memorias, y para el cliente dos
destinos. `memoria/encargos/temas/{nombre}` es del encargo `temas`, como la lee Datalum. La
forma de antes de las carpetas, `memoria/{nombre}`, es un tema: así una escritura de antes
del despliegue se comprueba con una lectura de después. Una lectura que no nombra la
memoria con el nombre exacto que Datalum busca no comprueba nada.

El cliente lee la memoria como la sirve Datalum: el archivo va dentro de un marco, con
cada línea prefijada con «| »; por la ruta del cerebro llega anidado; y «no existe»
llega como `agent_memory_not_found`. Desde v2.326.0 `brain_read` corta también una
memoria, y lo que dice del tramo (`offset`, `next_offset`, `truncado`) va al lado del
detalle y no dentro: el cliente lo mira en los dos sitios. Un tramo no es la memoria
entera, aunque sea el último o traiga el cuerpo que se intentó escribir. Si la memoria
sigue, el cliente avisa al modelo con la continuación, como en un documento.

| Lo que muestra esa lectura | Qué hace el cliente |
|---|---|
| La memoria viva trae el título y el cuerpo que se intentó escribir | La da por aplicada y no deja repetirla |
| La memoria personal no existe, o sigue viva la misma memoria, con el mismo id, que había antes | La da por no aplicada y deja un reintento, uno solo |
| Una memoria compartida no existe o sigue igual | La deja incierta: la propuesta puede estar esperando la aprobación de una persona |
| Está cortada o es un tramo, falló, es de otro agente o de otro ámbito, o trae otro id con otro contenido | La deja incierta |

Mientras nadie haya leído el destino, el cliente no deja repetir una escritura incierta
y pide leerlo primero. Si la lectura no la resolvió, repetirla lo decide la persona en el
diálogo de la aplicación, que le avisa de que puede duplicarla; en `bypassPermissions` se
niega. Un cambio del catálogo incierto no se puede comprobar desde el cliente: repetirlo
lo decide la persona desde el principio. Nada de esto
asegura que una operación se ejecute una sola vez; eso sólo podría hacerlo Datalum con
una clave de idempotencia.

## Dónde corre el cliente

| Aplicación | ¿Corren los controles? | Cómo se sabe |
|---|---|---|
| Claude Code (terminal, pestaña Code del escritorio, VS Code) | Sí | Comprobado en la versión 2.1.286: corrieron dentro de las evaluaciones y dejaron su estado |
| Codex (CLI, escritorio, ChatGPT Work local) | Al iniciar la sesión, sí; antes y después de cada herramienta, sin comprobar. Sin diálogos | Con Codex CLI 0.167.0, el que trae la app, `SessionStart` corrió y dejó su estado después de que la persona confió en los hooks en `/hooks`. `PreToolUse` y `PostToolUse` aparecen en `/hooks` y su salida cumple las reglas con que Codex la lee (`output_parser.rs`), pero no se han visto correr en Codex con una herramienta de Datalum, ni se midió cómo entrega Codex a `PostToolUse` la respuesta de una herramienta MCP, de donde el control saca el agente de la conversación. `PostToolUseFailure` y `PermissionDenied` no existen en Codex |
| Grok Build | Sin comprobar | Su documentación dice que corre hooks de plugins, que sólo `PreToolUse` bloquea y que ignora la salida de los demás eventos. Ahí valdrían las negaciones y no los avisos al modelo |
| Claude (chat web y de escritorio) | No | Los hooks de un plugin se ignoran en el chat |
| ChatGPT (chat) | No | El chat no ejecuta hooks |

Donde no corren, quedan la Skill y Datalum. Los controles necesitan Node 18 o posterior
en la máquina. Si falta, la aplicación sigue sin ellos y no bloquea nada.

En Codex los controles hacen lo mismo, con dos diferencias que pone Codex. Un hook de
Codex no puede pedir que la aplicación le pregunte a la persona: lo que en Claude Code es
un diálogo, en Codex se niega con el motivo, como en `bypassPermissions`. Y Codex sólo
acepta cambiar los argumentos de una llamada si el hook la aprueba a la vez; los
controles nunca aprueban, así que una llamada que saldría sin el contexto de la
conversación se niega y el modelo la repite con él. En la transcripción de Codex sólo
cuenta como de la persona lo que Codex marca como escrito por ella.

Los controles nunca aprueban una llamada por la persona. Pueden negar, pedir que la
aplicación le pregunte a la persona o completar un argumento; la decisión de permitir
sigue en el panel de la aplicación.

## Lo que guarda el cliente

Un archivo por sesión en el directorio de datos del plugin, legible sólo por el usuario
del sistema y protegido con un candado, porque la aplicación puede lanzar a la vez los
controles de varias llamadas paralelas. Guarda:

- qué agente y versión eligió la conversación, su contexto y cómo se obtuvo la elección;
- qué documentos del cerebro se leyeron;
- por cada escritura, su estado y las huellas sha256 de su destino y su contenido, más el
  id de memoria que devolvió Datalum;
- la cuenta de fallos.

No guarda cifras, filas, mensajes ni citas de la persona, nombres o títulos de lo
escrito, ni credenciales. Una huella no es anonimato: con el texto en la mano se puede
comprobar si coincide. Para reconocer una elección lee la transcripción que entrega la
aplicación y no copia nada de ella. Si un control falla, el registro de depuración sólo
recibe la clase del error. Los archivos de más de siete días se borran al iniciar una
sesión.

Un estado guardado por la 2.0.0 se migra la primera vez que se lee: pierde la frase con
que se eligió el agente y conserva el agente, su contexto y las escrituras pendientes.
La 2.0.0 no guardaba qué agente hizo cada escritura: las posteriores a la elección del
agente vigente se le atribuyen a él, y las anteriores quedan sin dueño. Repetir una de
ésas, mientras dure su ventana de 30 minutos, lo decide la persona. El agente que estaba
elegido sigue elegido; lo que la persona eligió antes de actualizar no vuelve a elegir.

## Los paneles de cada aplicación

Cuántas veces se le pide permiso a la persona lo decide la aplicación. El plugin no lo
cambia.

| Aplicación | Qué ofrece su panel | Límite |
|---|---|---|
| Claude (web y escritorio) | Por herramienta o grupo: permitir siempre, pedir aprobación o bloquear. En el aviso: permitir una vez o siempre | Lo configura cada persona, o la organización |
| Claude Code | Reglas de permiso por herramienta, con `mcp__plugin_datalum_datalum__*` para todo el conector | Sin comprobar cómo se combina una regla de permitir con un «preguntar» de los controles |
| ChatGPT | Preguntar siempre, permitir lecturas, permitir acciones de bajo riesgo o permitir todo | «Permitir siempre» no se ofrece a miembros de espacios gestionados. La lista de herramientas del conector queda fija hasta que un administrador pulsa Refresh |
| Grok Build | Modo «Ask» con «Always allow» y «Never allow», y reglas por servidor | Sin comprobar |

Si la aplicación pregunta en cada llamada de lectura, el arreglo está en su panel:
permitir las lecturas de Datalum. Las confirmaciones que pide el asistente en la
conversación son otra cosa y la Skill las acota a una por encargo.

Desde v2.256.0 cada herramienta de Datalum trae sus anotaciones de MCP: `readOnlyHint`
si sólo lee, `destructiveHint` si su cambio puede borrar o reemplazar algo,
`idempotentHint` si repetirla con los mismos argumentos deja lo mismo, y
`openWorldHint` en falso, porque no sale de Datalum. Son pistas para el panel de la
aplicación: la especificación de MCP no las da por garantía de lo que hace una
herramienta, y Datalum sigue validando cada llamada. Cómo las usa el panel de cada
aplicación no se comprobó.

## Lo que todavía pide un cambio de plataforma

Son propuestas para quien administra el servidor. Hoy el plugin cubre cada hueco desde
el cliente, donde puede, o lo deja escrito como límite.

| Hueco | Qué pasa hoy | Propuesta |
|---|---|---|
| Sólo `use_agent` dice bajo qué agente corrió una llamada | Si una llamada corre con el agente de otra conversación, la respuesta no lo delata | Que cada respuesta nombre el agente y la versión con que se sirvió |
| El texto de `agent_context_conflict` manda quitar el contexto y repetir | Seguirlo puede correr la llamada con el agente de otra conversación. El cliente niega esa repetición y deja las dos salidas: volver a elegir con `use_agent` o, si la persona quiere otro agente, soltar con `release_agent`. Soltar sin el contexto suelta el agente que tiene puesto la conexión, que es el de la otra conversación: esa conversación tendrá que volver a elegir el suyo. Con la selección caducada pasa lo mismo aunque nadie haya visto un conflicto. En Codex soltar cuesta una llamada más: el cliente no puede quitar el contexto y le pide al modelo repetirla sin él | Que el rechazo mande volver a elegir o soltar |
| La cita de la elección y la orden de cada escritura se exigen y no prueban nada | Desde v2.256.0 Datalum guarda la orden con el cambio y la enseña en Observabilidad, pero una cita auténtica no prueba consentimiento, y el servidor no puede saber si la persona aprobó | Que la elección y los borrados se confirmen en el panel o con un mecanismo del cliente que el servidor pueda verificar |
| Volver a elegir tras una caducidad toma la última versión | Recuperar una sesión puede cambiar de versión sin que nadie lo pida | Permitir volver a elegir conservando la versión |
| La memoria no tiene clave de idempotencia ni recuperación definida ante un tiempo agotado | Repetir una escritura deja una versión invalidada de más | Una clave de idempotencia en `remember` |
| El resumen del contrato no trae las anotaciones | Desde v2.256.0 Datalum marca cada herramienta con `readOnlyHint` y `destructiveHint`, pero el resumen que recibe el plugin sólo lleva nombres, argumentos y huellas. El cliente sigue reconociendo como escritura la memoria y las llamadas con `confirm: true` | Que el resumen del contrato lleve las anotaciones de cada herramienta |
| No hay un contrato público por despliegue | El plugin depende de un aviso con el resumen | Ver `integracion-servidor/README.md` |

## Lo que nada de esto garantiza

Que un documento del cerebro se haya entregado completo no prueba que el modelo lo
entendió ni que lo va a obedecer. Los controles reducen errores concretos y dejan
rastro; no vuelven determinista a un modelo ni eliminan las respuestas equivocadas. Las
cifras salen de Datalum y los cálculos propios del asistente se hacen con código donde
la aplicación lo permite, pero una respuesta libre se evalúa aparte.
