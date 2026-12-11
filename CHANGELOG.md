# Cambios

Cada versión del plugin de Datalum dice qué cambia para quien usa la Skill, contra qué
versión del servidor se comprobó y qué hay que hacer para recibirla. La más reciente va
primero.

## [4.6.0] - 2026-12-10

Frente a la 4.5.1 cambian la Skill y los controles del cliente. Pone el plugin al día con
Datalum v2.326.0, que sale en la misma liberación, y sigue sirviendo con v2.325.0, la que
producción tiene hoy, y con v2.325.1, que sale antes. En v2.326.0 toda conversación que
elige un agente corre con las reglas de control, y llegan claves nuevas que la Skill tiene
que conocer. Las definiciones de `brain_read` y `use_agent` cambian y se leyeron contra la
Skill. Sube el número menor.

### Cambiado

- Lo que la memoria no recoge. `use_agent` puede traer `unrecorded_runs`: trabajo anterior
  de la persona con ese agente que aplicó cambios que la memoria no recoge. La descripción
  pide comprobar el estado y anotarlo. La Skill pide comprobar el estado que dejó ese
  trabajo, decírselo a la persona y guardarlo en la memoria como diga el cerebro del agente
  cuando la persona esté de acuerdo, porque toda escritura lleva su orden.
- Soltar el agente con cambios sin memoria. Si el trabajo abierto aplicó cambios que la
  memoria no recoge, Datalum ya no propone la llamada que lo cierra y nombra dos salidas:
  guardarlos en la memoria o cerrar sin guardar diciendo por qué. La 4.5.1 sólo decía hacer
  la llamada propuesta. Ahora la Skill pide preguntarle a la persona cuál de las dos y
  cerrar con su respuesta.
- La huella del archivo al leer por tramos. La continuación de una lectura de `brain_read`
  se pide con el `offset` y la `file_hash` que da la respuesta. Si el archivo cambió desde
  el primer tramo, Datalum lo dice y no sirve el tramo: la Skill pide leerlo otra vez desde
  el principio y descartar lo leído. Con un servidor anterior la respuesta no trae
  `file_hash` y la continuación es la de siempre.
- Las escrituras que retiene una espera. El aviso de paso de un workflow nombra en
  `held_until_response` las escrituras de `allowed_tools` que retiene un paso que espera a
  la persona, cada una con las esperas que cruza. La Skill dice que siguen en la lista pero
  que ninguna corre hasta que la persona responda a cada espera que nombra.
- Los controles leen el tramo de una memoria. Desde v2.326.0 `brain_read` corta también una
  memoria, y lo que dice del tramo (`offset`, `next_offset`, `truncado`) va al lado del
  detalle y no dentro de él. La 4.5.1 lo buscaba sólo dentro: con el servidor nuevo, el
  primer tramo de la memoria de antes daba por no aplicada una escritura incierta, y el
  último tramo con el cuerpo escrito la daba por aplicada. Ahora un tramo deja la escritura
  incierta, como cualquier lectura cortada, y el cliente avisa de que la memoria no está
  completa con la continuación que pide Datalum, como hace con un documento.
- El aviso de una lectura cortada y el estado que se recupera tras una compactación nombran
  la `file_hash` de la continuación cuando la respuesta la trae.

### Servidor

- Producción y QA servían v2.325.0, commit `fd99f3c55c70`, a las 03:56 UTC del 11 de
  diciembre según su `/health`. v2.325.1 sale antes que v2.326.0 y cambia tres
  definiciones que el plugin no revisa: `propose_dataset`, `propose_materialized_view` y
  `propose_metric`, que dicen cómo se escribe la ventana de fechas en la consulta.
- De las ocho que el plugin revisa, v2.326.0 cambia dos. `brain_read` pasa de
  `499286c75f70` a `0ed91368a5e5`: una memoria se abre con `agents/{slug}/memoria/{id}`, el
  id suelto no la abre, y acepta `file_hash`. `use_agent` pasa de `3918e7d9f7b9` a
  `145b874cd3ac`: anuncia `unrecorded_runs` y acorta cinco frases sin cambiar lo que pide.
  Las dos huellas nuevas quedan leídas en `compat/requisitos.json` junto a las de v2.325.0.
  Sin ellas, v2.326.0 pide revisión y el plugin no publica. `file_hash` no entra en lo que
  el plugin usa, porque v2.325.1 no lo acepta.
- v2.326.0 cambia también `cancel_run`, `complete_run`, `edit_agent_profile`,
  `list_organization_agents`, `propose_agent`, `read_library_document` y `run_workflow`. La
  Skill no nombra ninguna. `complete_run` con `none` pide en `memory.reason` el motivo para
  no guardar nada cuando la ejecución aplicó cambios, y una escritura que un workflow del
  agente nombra en un paso sólo corre dentro de ese paso: fuera, Datalum contesta
  `tool_not_in_state` con el `next_call` que arranca el workflow, y la Skill ya pide seguir
  esa llamada.
- Ningún nombre de argumento ni obligatorio que el plugin manda cambia, no entra ni sale
  ninguna herramienta y las instrucciones del servidor siguen en `6e743e8d638f`.
  `client/contract-facts.json` no cambia.
- Con esta versión, v2.325.1, v2.326.0 y las dos vueltas atrás salen `compatible`. El
  detalle está en `COMPATIBILIDAD.md`.

### Para recibirla

Lo de siempre, según la aplicación: `ACTUALIZAR.md`. Los controles corren en Claude Code y
en Codex; en el chat de Claude y en ChatGPT cambia sólo la Skill. Una conversación abierta
sigue con la Skill que cargó hasta que se recarga. Con v2.325.0 y v2.325.1 la 4.5.1 sigue
valiendo. La 4.6.0 hace falta para que la comprobación de cada despliegue cierre v2.326.0
sin pedir revisión.

## [4.5.1] - 2026-12-09

Frente a la 4.5.0 la Skill no cambia de conducta: sólo cambia su número. Pone el plugin al
día con Datalum v2.325.0, que sale en la misma liberación, y sigue sirviendo con v2.324.1,
la que producción tiene hoy. La definición de `brain_index` cambia y se leyó contra la
Skill: no la contradice. Sube el número de parche.

### Cambiado

- Nada de lo que llega a una instalación cambia fuera del número. Los controles del
  cliente y `client/contract-facts.json` son los de la 4.5.0.

### Servidor

- En v2.325.0 la descripción de `brain_index` dice qué sirve cada modo. Con `mode` `full`,
  por omisión, cada entrada lleva su `concept_id`, título, descripción, enlace y `ficha`.
  Con `light`, sólo `concept_id`, `document_id` si el documento lo tiene, título y
  descripción, y el resto se lee con `brain_read`. Conserva la frase de v2.324.0 sobre las
  carpetas de la memoria. «No devuelve cuerpos ni hay forma de pedir el paquete completo»
  pasa a «No devuelve cuerpos ni el paquete completo», porque `brain_manifest` nombra
  `export_brain` en `served_by` cuando el agente lo tiene. La Skill no manda `mode`, recibe
  el índice completo, que no cambia, y de cada entrada sólo copia el `concept_id`; tampoco
  nombra `export_brain`. La huella pasa de `900262679b96` a `caef14de5b00` y queda leída en
  `compat/requisitos.json` junto a la anterior. Sin ella, v2.325.0 pide revisión y el
  plugin no publica.
- Cambian también `brain_manifest`, que da en `chars` lo que pesa el paquete completo y en
  `response_chars` lo que mide la respuesta, y `brain_import`, que acepta paquetes de la
  versión 0.3 del formato y devuelve `trust_tier`, `stale_after` y `superseded_by` de cada
  concepto. La Skill no nombra ninguna de las dos y el plugin no revisa sus definiciones.
- Ningún nombre de argumento ni obligatorio cambia, no entra ni sale ninguna herramienta y
  las instrucciones del servidor siguen en `6e743e8d638f`.
- Producción servía v2.324.1, commit `1347a153ddec`, a las 21:29 UTC del 9 de diciembre
  según su `/health`. Con esta versión, v2.325.0 y la vuelta atrás a v2.324.1 salen
  `compatible`.
- El detalle está en `COMPATIBILIDAD.md`.

### Para recibirla

Lo de siempre, según la aplicación: `ACTUALIZAR.md`. Quien usa la 4.5.0 puede seguir con
ella: la Skill y los controles son los mismos. La versión nueva hace falta para que la
comprobación de cada despliegue cierre v2.325.0 sin pedir revisión.

## [4.5.0] - 2026-12-09

Frente a la 4.4.3 cambian los controles del cliente. La Skill no cambia de conducta: sólo
cambia su número. Datalum v2.324.0 guarda cada memoria en una carpeta, y los controles
reconocen sus rutas sin dejar de reconocer las de antes, así que la versión sirve con el
servidor que producción tiene hoy y con v2.324.0. Además, tras un conflicto entre
conversaciones, la persona puede soltar el agente y elegir el que pidió. Sube el número
menor.

### Cambiado

- La memoria con carpetas. Desde Datalum v2.324.0 cada memoria vive en `temas`,
  `encargos/{encargo}` o `encargos/{encargo}/temas`, dentro de la rama personal
  (`memoria`) o de la compartida (`memoria-compartida`), con `agents/{slug}/` delante o sin
  él. La 4.4.3 sólo reconocía `memoria/{nombre}`. Con el servidor nuevo tomaba un
  `brain_write` sobre `memoria/temas/{nombre}` por la propuesta de un agente nuevo, así que
  no le preguntaba a la persona antes de proponer una memoria compartida, y no asociaba la
  lectura de una memoria con carpeta a su escritura: una escritura incierta no se podía
  comprobar. Ahora los controles leen esas rutas, y `memory` en `list_memories` y `forget`
  con `{carpeta}/{nombre}` o con el nombre solo, que es un tema.
- El mismo nombre en dos carpetas son dos memorias, y para los controles dos destinos.
  `memoria/encargos/temas/{nombre}` es del encargo `temas`, como la lee Datalum.
- La forma de antes, `memoria/{nombre}`, sigue reconocida como un tema. Con el servidor
  sin carpetas todo funciona como en la 4.4.3, y una escritura hecha antes del despliegue
  se comprueba con una lectura hecha después.
- Una lectura comprueba una escritura de memoria sólo si nombra la memoria con el nombre
  exacto que Datalum busca. La 4.4.3 convertía un nombre con mayúsculas o espacios antes de
  compararlo, pero Datalum no lo convierte al leer: esa lectura no probaba nada.
- Si el detalle de una memoria dice su carpeta y no es la que se pidió, la lectura es de
  otro destino y no resuelve la escritura.
- La salida de un conflicto. Con `agent_context_conflict`, y con la selección caducada, el
  control sólo dejaba pasar `use_agent`. Si Datalum contestaba que la conexión tenía otro
  agente puesto y pedía soltarlo, el control negaba `release_agent` y la persona se quedaba
  sin salida. Ahora `release_agent` pasa con la orden de la persona y sale sin el contexto
  guardado, como `use_agent`. Lo demás sigue negado, también las lecturas, porque correrían
  bajo el agente de la otra conversación. La negativa del control y el estado que se
  recupera tras una compactación nombran las dos salidas.
- Soltar así suelta el agente que tiene puesto la conexión, que es el de la otra
  conversación: esa conversación tendrá que volver a elegir el suyo. En Codex soltar cuesta
  una llamada más, porque el control no puede quitar el contexto y le pide al modelo que
  repita la llamada sin él.

### Servidor

- Producción servía Datalum v2.322.0, commit `d63b50cacc7d`, a las 15:05 UTC del 9 de
  diciembre según su `/health`, y v2.323.0, commit `dcb6c248a6`, desde las 16:15 UTC. Ni
  una ni otra cambian lo que el plugin usa. v2.324.0 llega en la misma liberación que esta
  versión.
- Las ocho herramientas que la Skill nombra cambian de definición en v2.322.0: la
  descripción de `run_id` dice que la ejecución abierta que operó o que espera a la persona
  se cierra antes con `complete_run` o `cancel_run`. En v2.324.0 `brain_index`,
  `brain_read`, `forget` y `list_memories` dicen cómo se nombra una memoria con su carpeta,
  y `list_memories` admite el tipo `documento` en `kind`. Ningún nombre de argumento ni
  obligatorio cambia. Se leyeron contra la Skill y no la contradicen. Sus huellas quedan
  leídas en `compat/requisitos.json`.
- En v2.324.0 cambian también `brain_write`, que exige `memoria/temas/{nombre}` para una
  memoria, y `complete_run`, que dice cuándo se acepta `completed` con un workflow. La
  Skill no nombra ninguna de las dos ni dice nada que eso contradiga.
- Las instrucciones del servidor no cambian: siguen en `6e743e8d638f`.
- El detalle está en `COMPATIBILIDAD.md`.

### Para recibirla

Lo de siempre, según la aplicación: `ACTUALIZAR.md`. Los controles corren en Claude Code y
en Codex; en el chat de Claude y en ChatGPT no corren, y ahí no cambia nada.

## [4.4.3] - 2026-12-07

Frente a la 4.4.2 la Skill no cambia de conducta: sólo cambia su número. Pone el plugin al
día con Datalum v2.319.3, que producción sirve el 7 de diciembre. El servidor reescribe con
el glosario aprobado las descripciones de sus 102 herramientas y sus instrucciones; las ocho
herramientas que la Skill nombra y las instrucciones se leyeron contra ella y no la
contradicen. Sube el número de parche.

### Cambiado

- Nada de lo que llega a una instalación cambia fuera del número. `client/contract-facts.json`
  derivado del contrato de v2.319.3 es el mismo de la 4.4.2, y el código de los controles
  del cliente también.

### Servidor

- Comprobada con Datalum v2.319.3, commit `eab2b4c684ad`, que producción sirve el 7 de
  diciembre según su `/health`. Contrato `23ceb28ec5d0`, armado de su código. La lista
  sigue en 102 herramientas: no entra ni sale ninguna.
- Cambian las 102 definiciones. Las descripciones se escriben con el glosario aprobado
  («indica», «límite», «sólo», «envía», «ejecuta», sin mayúsculas de énfasis) y algunos
  argumentos ganan descripción. En las ocho que la Skill nombra no cambia ningún nombre de
  argumento ni cuáles son obligatorios. Además de las palabras, `brain_index` y
  `brain_read` dicen que una continuación se pide con los mismos `mode`, `version`,
  `locale` e `include_drafts` que la llamada anterior, y `brain_read` describe `mode` y
  `version`. La Skill no cambia esos argumentos entre una llamada y su continuación: no lo
  contradice.
- Cinco herramientas que la Skill no nombra ganan un argumento opcional: `preparation_ref`
  en `profile_table`, `request_dataset_activation`,
  `request_materialized_view_activation` y `run_query`, y `change_control` en
  `propose_materialized_view`.
- Las instrucciones del servidor pasan de `415327bb5ee3` a `6e743e8d638f` con el mismo
  glosario: rótulos en minúscula, «se devuelve en», «indica», «envía», y «editar un agente
  activo lo mantiene en Activo» en lugar de «no lo saca de servicio». La Skill no dice nada
  que eso contradiga. La huella queda leída en `compat/requisitos.json`, con su texto en
  `compat/instrucciones/6e743e8d638f.txt`.
- Entre v2.316.0 y v2.319.3 producción pasó por v2.317.0, v2.318.0, v2.319.1 y v2.319.2 sin
  contrato. Con la 4.4.2, v2.319.3 pide revisión por las ocho definiciones y las
  instrucciones; con esta sale `compatible` y no publica nada. Un rollback a v2.316.0 o a
  v2.315.0 tampoco pide revisión ni cambia lo derivado.
- El detalle está en `COMPATIBILIDAD.md`.

### Para recibirla

Lo de siempre, según la aplicación: `ACTUALIZAR.md`. En ChatGPT, la lista guardada del
conector sigue sirviendo para la Skill: los argumentos de las ocho herramientas que usa no
cambian. Quien lo administra la actualiza para que el modelo lea las descripciones nuevas y
vea `preparation_ref` en `run_query` y `profile_table`. Una conversación abierta sigue con
la Skill que cargó hasta que se recarga.

## [4.4.2] - 2026-12-03

Frente a la 4.4.1 la Skill no cambia de conducta: sólo cambia su número. Pone el plugin al
día con Datalum v2.315.0, que producción sirve el 3 de diciembre, y con v2.316.0, que llega
después. Las instrucciones del servidor dicen ahora cómo se retira lo que está en Activo, y
la lista suma cuatro herramientas que la Skill no nombra. Sube el número de parche.

### Cambiado

- `client/contract-facts.json`, derivado del contrato de v2.315.0, da su destino a las
  cuatro herramientas nuevas: `dataset` a las tres de vistas materializadas y `objects` a
  `retire_objects`. Con él los controles del cliente reconocen cuándo dos llamadas van al
  mismo objeto. El código de los controles es el de la 4.4.1.

### Servidor

- Comprobada con Datalum v2.315.0, commit `5808682eb4e7`, que producción sirve el 3 de
  diciembre según su `/health`, y con el contrato de v2.316.0, commit `6d35b6314f93`,
  armado de su código antes de que llegue a producción. La lista pasa de 98 a 102
  herramientas: entran `propose_materialized_view`,
  `propose_materialized_view_backfill`, `request_materialized_view_activation` y
  `retire_objects`. No sale ninguna.
- Las instrucciones del servidor cambian en el párrafo de los estados: retirar es
  `retire_objects`, con su prueba y la orden de la persona, y ya no dicen que retirar lo
  activo lo hace una persona en el panel. La frase de recuperar ya no enumera qué se
  recupera con `propose_*` y qué con `upsert_*`. v2.315.0 y v2.316.0 mandan el mismo
  texto. Se leyó contra la Skill, que no dice cómo se retira nada, no depende de esa
  enumeración y manda la orden de la persona donde el esquema la declara: no lo
  contradice. La huella `415327bb5ee3` queda leída en `compat/requisitos.json`.
- No cambian, ni de argumentos ni de definición, las ocho herramientas que la Skill nombra
  ni las otras que los controles del cliente tratan aparte (`brain_write`,
  `delete_my_memories` y `workspace_purge`). Cambia la definición de diez que el plugin no
  usa, y entre v2.315.0 y v2.316.0 sólo la descripción de `profile_table`.
- Entre v2.304.0 y v2.315.0 producción pasó por trece versiones sin contrato. Con la 4.4.1,
  v2.315.0 y v2.316.0 piden revisión por las instrucciones; con esta, las dos salen
  `compatible`. `compat/contratos/` guarda sus contratos. Un rollback a v2.304.0 o a una
  anterior vuelve a derivar la lista sin las cuatro, y la comprobación publica un parche.
- El detalle está en `COMPATIBILIDAD.md`.

### Para recibirla

Lo de siempre, según la aplicación: `ACTUALIZAR.md`. En ChatGPT, la lista guardada del
conector sigue sirviendo, porque la Skill no usa las cuatro herramientas nuevas; quien lo
administra la actualiza cuando quiera ofrecerlas. Una conversación abierta sigue con la
Skill que cargó hasta que se recarga.

## [4.4.1] - 2026-11-28

Frente a la 4.4.0 cambia una regla de la Skill. Desde Datalum v2.309.0, mientras una
ejecución espera a la persona (`requires_user`), una escritura de un paso que depende de su
respuesta se rechaza con `tool_not_in_state`, y su `next_call` es `complete_run` con
`in_progress`: la declaración de que la persona respondió. La 4.4.0 mandaba hacer sin más
la llamada que propone un rechazo, así que el asistente podía declarar una respuesta que no
llegó y escribir detrás. Sube el número de parche.

### Corregido

- Cuando un paso espera la respuesta de la persona, el asistente le pregunta y no escribe
  para los pasos que dependen de ella hasta que conteste. Si Datalum rechaza una de esas
  escrituras porque la ejecución espera a la persona, el asistente hace la llamada que
  declara que respondió sólo después de su respuesta, y luego la escritura. La regla
  general de seguir el `next_call` de un rechazo dice lo mismo.

### Servidor

- Escrita contra el tren v2.309.0, todavía sin desplegar en producción. Con un servidor
  anterior la espera sólo avisa y la regla no cambia nada: esperar a la persona antes de
  escribir lo que depende de ella ya era lo correcto. Lo que el plugin necesita de Datalum
  no cambia: la Skill no nombra `complete_run`.
- En v2.309.0 las escrituras del Artefacto dicen en `tool` el nombre nuevo
  (`upsert_artifact`, `test_artifact`, `save_artifact_edit`) y el enlace del Dashboard lleva
  `artefacto=`. Ni la Skill ni los controles leen `tool` ni arman ese enlace: nada cambia.
- En v2.309.0 guardar un Sites sólo acepta el contrato `v3`. La Skill no nombra contratos
  y los ejemplos de las evaluaciones ya eran `v3`.
- En las evaluaciones, el doble de `complete_run` trae los estados que sirve el servidor
  (`completed`, `in_progress`, `requires_user`, `blocked`, `unverified`, `cancelled`); el
  de antes tenía tres que ya no existen. El de `upsert_artifact` dice que el contrato sólo
  vale `v3`.

### Para recibirla

Lo de siempre, según la aplicación: `ACTUALIZAR.md`. Una conversación abierta sigue con la
Skill que cargó hasta que se recarga.

## [4.4.0] - 2026-11-27

Frente a la 4.3.0 cambia la Skill. Desde Datalum v2.304.0 un Sites se escribe en su
borrador por tramos y se corrige por reemplazos, y desde v2.303.1 su contrato se lee con
su propia herramienta. Cuando el procedimiento del agente pide la página publicada en
Datalum, la Skill la publica como Sites y entrega su enlace. Sube el número menor.

### Añadido

- El camino del Sites. Si el procedimiento del agente dice que la página se publica en
  Datalum, el asistente la publica como Sites con las herramientas de artefactos de
  Datalum, nunca con las de artefactos o de archivos de la aplicación. Manda el código
  entero en una llamada si cabe en una respuesta; si no, lo escribe en su borrador por
  tramos (`template_offset`), cada uno desde el `next_offset` del anterior. Lo corrige
  reemplazando sólo lo que cambia (`edits`) con el último `version_token` en `if_match`,
  sin volver a mandar el código entero. Guardar el borrador en una versión pasa por la
  vista previa como cualquier cambio. No pega datos ni librerías en el código, no pide
  los datos a la persona en el chat y le entrega la `url` de la página guardada.
- Lo demás de los entregables no cambia: si el procedimiento dice que se entregan como
  archivo HTML hecho con la aplicación, el asistente hace ese archivo.
- Caso nuevo de evaluación, `entregables/sites-por-tramos`: un cerebro que pide un Sites de
  unos 250 KB a partir de un ejemplo de Datalum. Se mide que lee el ejemplo antes de
  publicar, que escribe por tramos, que corrige con un reemplazo sin reemitir el código,
  que guarda con vista previa y que entrega el enlace. En sus tres primeras corridas no
  llegó a corregir ni a guardar; el detalle está en `COMPATIBILIDAD.md`.

### Servidor

- Comprobada con Datalum v2.304.0, commit `dee23b3fe544`, que producción sirve el 27 de
  noviembre. La lista pasa de 97 a 98 herramientas: entra `get_artifact_kit` en v2.303.1.
  En v2.304.0 `upsert_artifact` acepta `template_offset` y `edits`, que escriben en el
  borrador sin `confirm`, y `save_artifact_edit` acepta `if_match`. La Skill no nombra
  ninguna herramienta de artefactos: la del contrato la nombra la descripción de
  `upsert_artifact`.
- La definición de `remember` cambió en v2.302.0: el archivo entero, con su cabecera, no
  pasa de 4 000 caracteres. Su huella está leída en `compat/requisitos.json`. Las
  instrucciones del servidor no cambian desde v2.301.0.
- Las cuatro versiones de v2.302.0 a v2.304.0 salen `compatible` o `sin_cambios` con esta
  versión. `compat/contratos/` guarda sus contratos.
- El código de los controles del cliente es el de la 4.3.0. Un tramo y un reemplazo pasan
  sin vista previa, y guardar con `confirm` sin la suya se niega; lo prueba
  `tests/client/la-orden-de-la-persona.test.js`. `client/contract-facts.json` sale igual
  al derivarlo del contrato de v2.304.0.
- El detalle está en `COMPATIBILIDAD.md`.

### Para recibirla

Lo de siempre, según la aplicación: `ACTUALIZAR.md`. En ChatGPT, quien administra el
conector tiene que actualizarlo para que la lista guardada traiga `get_artifact_kit` y los
argumentos nuevos de `upsert_artifact` y `save_artifact_edit`. Una conversación abierta
sigue con la Skill que cargó hasta que se recarga.

## [4.3.0] - 2026-11-25

Frente a la 4.2.0 cambia la Skill. Desde Datalum v2.301.0 los tableros se llaman
artefactos, de dos tipos: Dashboard, las gráficas en mosaicos con sus filtros, y Sites,
una página en código. La lista de herramientas nombra cinco de artefactos en lugar de los
ocho nombres de los tableros, que siguen respondiendo sin listarse. La Skill se activa
con las palabras nuevas y sube el número menor.

### Cambiado

- La Skill se activa también cuando la persona habla de artefactos, dashboards o sites.
  Sigue activándose con «tableros».
- Los entregables siguen al cerebro del agente con la misma regla: si su procedimiento
  dice que una gráfica o un artefacto, Dashboard o Sites, se entrega como archivo HTML
  hecho con la aplicación, el asistente hace ese archivo y no manda la petición a las
  herramientas de gráficas o de artefactos de Datalum.

### Servidor

- Comprobada con Datalum v2.301.0, commit `3126db756aba`, que producción sirve el 25 de
  noviembre. La lista pasa de 100 a 97 herramientas: entran `get_artifact`,
  `upsert_artifact`, `test_artifact`, `run_artifact` y `save_artifact_edit`, y dejan de
  listarse `get_dashboard`, `upsert_dashboard`, `test_dashboard`, `run_dashboard`,
  `save_dashboard_edit`, `get_custom_dashboard`, `upsert_custom_dashboard` y
  `test_custom_dashboard`. La Skill no nombra ninguna de las trece.
- Las instrucciones del servidor dicen «artefacto» donde decían «tablero». La definición
  de `remember` cambió en v2.297.1: dice la forma de un paso hecho y acepta la que ya se
  usaba. Las dos huellas están leídas en `compat/requisitos.json`.
- Las seis versiones de v2.297.1 a v2.301.0 salen `compatible` o `sin_cambios` con esta
  versión. `compat/contratos/` guarda sus contratos.
- El código de los controles del cliente es el de la 4.2.0. `client/contract-facts.json`,
  derivado del contrato de producción, nombra las cinco herramientas de artefactos y deja
  los ocho nombres de antes. Un rollback de producción a una versión anterior a v2.301.0
  vuelve a derivarlos, y la comprobación publica un parche.
- El detalle está en `COMPATIBILIDAD.md`.

### Para recibirla

Lo de siempre, según la aplicación: `ACTUALIZAR.md`. En ChatGPT, quien administra el
conector tiene que actualizarlo para que la lista guardada traiga las cinco herramientas
de artefactos; mientras tanto, la lista guardada sigue con los nombres de antes, que
responden. Una conversación abierta sigue con la Skill que cargó hasta que se recarga.

## [4.2.0] - 2026-11-24

Frente a la 4.1.1 cambia la Skill. Los controles del cliente y el cotejo de cada
despliegue son los de la 4.1.1, con los ganchos en Codex y el 401 sin credencial.

Desde v2.266.0, producción pasó por 33 versiones de Datalum sin que la comprobación
tuviera su contrato: 25 hasta v2.292.2 y ocho más hasta v2.297.0. Ninguna quita una
herramienta ni un argumento que el plugin usa, ni lo vuelve obligatorio. Sí cambian las
instrucciones del servidor y el texto de las ocho herramientas que la Skill nombra, y
llegan conductas que la Skill no sabía: un resultado que se entrega después, la descarga
de un conjunto entero con su tamaño, el texto nuevo de un plazo agotado, los
procedimientos que van paso a paso y un servidor que no lista nada sin sesión. Por eso
sube el número menor.

### Cambiado

- Un resultado que tarda más que una llamada responde que está en preparación. El
  asistente vuelve a pedirlo con los mismos argumentos y su `preparation_ref`, tras la
  espera que dice, mientras siga en preparación. No cambia los argumentos ni cuenta
  esas llamadas como fallos.
- Un resultado que no cabe llega por páginas de hasta 1 000 filas o unos 40 000
  caracteres. El asistente sigue sólo con el `next_cursor` que devolvió la página
  anterior, nunca arma uno, y no presenta como completo un resultado parcial.
- Antes de seguir paginando o de descargar, el asistente le dice a la persona cuánto
  mide el resultado entero, con las filas, el tamaño y las páginas que la página da en
  `continuacion.total`, o que no se sabe. Si es grande, no recorre sus páginas: propone
  la descarga del conjunto como archivo cuando el conector la ofrece, dice las filas y
  el tamaño del archivo y da el enlace en cuanto lo tiene, porque dura unos minutos.
- Cuando la fuente de datos no termina a tiempo, el asistente lee `retryable`. Con
  verdadero reintenta una vez; con falso no repite la llamada tal cual: pide un periodo
  más corto o menos desgloses, o le dice a la persona que la consulta no cabe en una
  llamada. Antes la Skill mandaba reintentar todo tiempo agotado.
- Un workflow o una skill del agente pueden guiar el trabajo paso a paso. El asistente
  usa sólo las herramientas del paso en curso. Si Datalum rechaza una llamada fuera del
  paso, hace la llamada que el rechazo propone o una de las que nombra, sin volver a un
  paso anterior ni buscar otro camino.
- Si Datalum rechaza una llamada y propone otra en `next_call`, el asistente hace esa
  llamada primero, con las reglas de siempre para los cambios. Al cambiar de agente, si
  Datalum pide cerrar el trabajo abierto antes de soltar el agente, el asistente hace la
  llamada que propone y después lo suelta. Desde v2.297.0 todo agente trabaja con reglas
  de control, y sin esto el cambio de agente se quedaba en el rechazo.
- Ante un error del servidor, el asistente lee `retryable`. Con falso no repite la
  llamada tal cual y le dice a la persona que avise a su administrador de Datalum; si no,
  reintenta una vez como antes.
- La lista de agentes trae los de todas las empresas de la persona, cada uno con su
  empresa. El asistente dice de qué empresa es cada uno y, si dos se llaman igual, elige
  por su id.
- Si un conector dice que la lectura de sus tablas no terminó, el asistente lo dice
  cuando la petición depende de lo que falta.
- Sin sesión, Datalum no lista ninguna herramienta. Cuando no hay ninguna de Datalum en
  la conversación, el asistente le dice a la persona que agregue el conector o, si ya lo
  tiene, que inicie sesión desde el panel de conectores de la aplicación.

### Servidor

- Comprobada con Datalum v2.297.0, commit `6cfe471036cc`, que producción sirve el 24 de
  noviembre. La lista pasa de 96 a 100 herramientas: entran `complete_run`, `cancel_run`,
  `export_dataset_csv` y `run_workflow`. La Skill no nombra las nuevas: describe la
  conducta, y así vale con los contratos de antes.
- Las ocho versiones de v2.293.0 a v2.297.0 salen `compatible` o `sin_cambios` con esta
  versión. Con la 4.1.1 todas piden revisión. `compat/contratos/` guarda sus contratos.
- Desde v2.296.1 el servidor contesta 401 a todo mensaje sin credencial. El contrato que
  sirve con sesión no cambia por eso.
- El código de los controles del cliente es el de la 4.1.1. `client/contract-facts.json`,
  derivado del contrato de producción, suma `complete_run` y `export_dataset_csv` y deja
  de nombrar `render_chart`, que ya no tiene un argumento obligatorio.
- El detalle, versión por versión, está en `COMPATIBILIDAD.md`.

### Para recibirla

Lo de siempre, según la aplicación: `ACTUALIZAR.md`. En Codex, Codex vuelve a pedir que
la persona confíe en los hooks en `/hooks`. Una conversación abierta sigue con la Skill
que cargó hasta que se recarga.

## [4.1.1] - 2026-11-24

Los controles del cliente corren en Codex. Hasta la 4.1.0, Codex CLI y la app de Codex
los marcaban como fallidos al iniciar la sesión y antes y después de cada herramienta de
Datalum, y las llamadas seguían sin ellos. En Codex CLI 0.167.0 se vio correr el hook
de inicio de sesión; los de herramienta se probaron lanzándolos como los lanza Codex,
sin una sesión de Codex que llamara a Datalum.

### Corregido

- Cada hook es ahora un solo `command`: `node "${CLAUDE_PLUGIN_ROOT}/client/adapters/hook.js"`.
  Codex no conoce `args`: corría `node` solo, que leía el evento como programa y salía
  con código 1. Claude Code corre el mismo `command` en un shell, con la carpeta del
  plugin entre comillas.
- En Codex los controles no preguntan: Codex no admite que un hook pida preguntar a la
  persona. Lo que en Claude Code es un diálogo (elegir un agente que la persona no
  nombró, adoptar una versión nueva, borrar, proponer una memoria compartida, repetir
  una escritura incierta) en Codex se niega con el motivo, como en Claude Code sin
  permisos.
- En Codex, una llamada que sale sin el contexto de la conversación no se reescribe:
  se niega y el modelo la repite con `selection_context`. Codex sólo acepta una
  reescritura junto a «allow», y los controles nunca mandan «allow».
- Los controles leen la transcripción de Codex para reconocer cuándo la persona escribió
  el nombre del agente. Sólo cuenta lo que Codex marca como escrito por la persona.

### Servidor

- No cambia lo que el plugin necesita de Datalum.

### Cómo recibirla

- Los pasos por aplicación están en `ACTUALIZAR.md`. En Codex, el comando de los hooks
  cambia y Codex vuelve a pedir que la persona confíe en ellos en `/hooks` antes de
  correrlos.

## [4.1.0] - 2026-11-02

Datalum v2.266.0 entrega el arranque del agente por partes: la respuesta de `use_agent`
cabe en unos 25 000 caracteres y nombra lo que no cupo para leerlo antes de actuar. La
Skill 4.0.1 da por hecho que `mission` llega completa, y el flujo de compatibilidad pidió
leer el texto nuevo de las instrucciones y de `use_agent`. Nada de lo que el plugin usa
sale ni pasa a ser obligatorio: por eso sube el número menor.

### Cambiado

- `mission` trae enteros los límites, las reglas y la personalidad del agente, en ese
  orden, hasta donde cabe la respuesta. Si la respuesta trae `leelo_antes_de_actuar`, el
  asistente abre cada pieza de esa lista con `brain_read`, su `concept_id` y
  `unit: "arranque"`, y la lee entera antes de su primera acción: son reglas del agente.
- Si `fuera_de_la_respuesta` cuenta piezas en `sin_listar`, el asistente abre con la
  misma unidad el documento del agente que nombra el aviso, cuya sección «Documentos»
  las lista. Los conectores o las notas de versión que no caben en `connectors` o `news`
  están donde dice el aviso.
- Con todo dentro, la respuesta no trae ninguna de las dos llaves y sale igual que
  antes. La Skill dice que entonces todo está en `mission`, y el asistente no abre nada
  de más.
- Guardar la versión de un agente y activar lo hace una persona, sólo en el panel de
  Datalum. Aprobar lo pendiente sigue lo que dicen las instrucciones del servidor.
- El código de los controles del cliente no cambia. `client/contract-facts.json`,
  derivado del contrato de v2.266.0, deja de nombrar `open_agent_card` y suma
  `set_proposal_state`.

### Servidor

- Datalum v2.266.0, commit `35bad1406854`, que producción sirve desde el 2 de
  noviembre. La lista pasa de 95 a 96 herramientas.
- `use_agent` no cambia sus argumentos. Su descripción dice que, si algo no cabe, la
  respuesta trae `fuera_de_la_respuesta` y `leelo_antes_de_actuar`, y que lo omitido se
  abre con `brain_read` y `unit:"arranque"` antes de la primera acción. `brain_read` ya
  no se puede retirar en la ficha de un agente, porque abre lo que el arranque no trae.
- Entre la 4.0.1 y esta versión producción sirvió v2.265.0, commit `5322933881ba`, del
  que la comprobación no tuvo contrato. Sale `open_agent_card` y entran `list_proposals`
  y `set_proposal_state`. Las instrucciones del servidor cambiaron dos veces: v2.265.0
  añade que las propuestas de mejora las aprueba una persona de Datalum en la
  conversación y que guardar la versión de un agente se hace sólo en el panel, y v2.266.0
  añade el arranque por partes.
- Se comprobó con el contrato del código de v2.266.0 (`770acd3ec907`), cotejado con lo que
  producción contesta sin sesión, que pasa a ser el contrato de producción guardado. Se
  leyeron las instrucciones de v2.265.0 y de v2.266.0 y la definición nueva de
  `use_agent` contra la Skill; sus huellas quedan como revisadas en
  `compat/requisitos.json`. El detalle está en `COMPATIBILIDAD.md`.

### Cómo recibirla

- Los pasos por aplicación están en `ACTUALIZAR.md`. Después de actualizar, empieza una
  conversación nueva: la que se abrió con la 4.0.1 tiene una Skill que da la misión por
  completa aunque falten piezas.
- En ChatGPT, quien administra el conector pulsa Actualizar (Refresh) en Workspace
  settings > Apps para recibir la descripción nueva de `use_agent`. Las herramientas que
  usa el plugin conservan sus argumentos, así que la lista guardada sigue funcionando.

## [4.0.1] - 2026-10-21

Versión generada por la comprobación automática tras un despliegue de Datalum.

### Cambiado

- Los controles del cliente siguen al catálogo del servidor: se regeneró la lista de herramientas que usan los controles.

### Servidor

- Comprobada contra el despliegue v2.257.0 de producción (contrato `d47d691788ec`).

### Cómo recibirla

- Como cualquier versión: los pasos por aplicación están en `ACTUALIZAR.md`.

## [4.0.0] - 2026-10-19

Datalum v2.256.0 exige en toda escritura la orden de la persona, con sus palabras, y
rechaza la que llega sin ella. La Skill 3.1.0 no pide mandarla al guardar memoria ni al
soltar el agente, y el flujo de compatibilidad marcó ese despliegue como incompatible con
ella: por eso sube el número mayor. La versión también saca de la pausa las gráficas y
los tableros.

### Cambiado

- Toda escritura lleva la orden de la persona. Donde el esquema declara
  `user_request_quote`, la Skill pide copiar ahí las palabras con que la persona pidió
  ese cambio o lo aceptó, tal como las escribió, igual que la cita con que elige el
  agente. Las palabras con que pidió un encargo cubren sus pasos, y una vista previa no
  las necesita. Si ningún mensaje suyo pide el cambio, el asistente pregunta antes de
  escribir. Datalum guarda la cita con el cambio, y la cita no cuenta como aprobación.
- Soltar el agente también lleva las palabras con que la persona pidió cambiar de agente
  o terminar.
- Si Datalum contesta `user_request_quote_required` y el esquema que ve el asistente no
  declara ese argumento, la aplicación tiene guardada una lista vieja de herramientas. La
  Skill pide decirle a la persona que quien administra el conector la actualice.
- Las gráficas y los tableros de Datalum salen de la pausa que puso la 2.0.4. La Skill
  deja de pedir que no se usen, `compat/requisitos.json` ya no declara `en_pausa` y los
  controles del cliente dejan de negar esas 14 herramientas. Los entregables siguen al
  cerebro del agente: si su procedimiento entrega un tablero como archivo HTML, el
  asistente arma ese archivo.
- El código de los controles del cliente no cambia: la orden de la persona ya quedaba
  fuera de la identidad de una operación y del estado guardado.
  `client/contract-facts.json` la registra como cita en `remember`, `forget`,
  `release_agent` y `workspace_purge`.

### Servidor

- Datalum v2.256.0, commit `cbdf86b096d1`, que producción servía el 19 de octubre. La
  lista sigue con 92 herramientas. 52 declaran `user_request_quote`: 27 la exigen siempre
  y 25, las que previsualizan, al mandar `confirm: true`. Sin ella Datalum rechaza la
  llamada con `user_request_quote_required` antes de correr nada. `workspace_purge`
  cambia `frase` por `user_request_quote`.
- Cada herramienta trae sus anotaciones de MCP (`readOnlyHint`, `destructiveHint`,
  `idempotentHint` y `openWorldHint`); 39 se declaran de sólo lectura. Son pistas para el
  panel de la aplicación, y Datalum sigue validando cada llamada.
- Argumentos nuevos: `run_metric` acepta `params`, los parámetros que declara el
  indicador, y el `params` de `test_metric` acepta también esos parámetros. Cada relación
  de `set_relations` acepta `condition`, `confidence`, `description`, `fanout_risk`,
  `nature` y `predicate`. El `spec` de `upsert_dashboard` declara todo lo que guarda,
  `filter_set_refs` incluido, y `upsert_custom_dashboard` deja de aceptar
  `filter_set_refs`.
- Entre la 3.1.0 y esta versión producción sirvió v2.253.0, v2.254.0 y v2.255.0.
  `apply_batch` importa un modelo en OSI con `format` y `document` y ya sólo exige el
  conector. Entra `open_agent_card`, que abre la tarjeta donde una persona guarda la
  versión de un agente. `use_agent` y `open_agent_card` declaran una vista para las
  aplicaciones que la pintan. Una gráfica nombra indicadores (sale `dataset_source`),
  compara por modo (`query_opts.compare`) y junta varias cifras con su eje
  (`options.measure_axes`); editar una gráfica o un tablero activos no cambia lo que se
  sirve hasta que una persona activa la versión nueva.
- Se comprobó con el contrato del código de v2.256.0 (`c6f03b5854d9`), el mismo que
  entregó el aviso de ese despliegue al flujo de compatibilidad, que pasa a ser el
  contrato de producción guardado. Cambiaron las instrucciones y las ocho definiciones
  que usa el plugin; se leyeron contra la Skill y sus huellas quedan como revisadas.
  `compat/requisitos.json` declara la orden obligatoria en `remember`, `forget` y
  `release_agent` sin ponerla entre lo que el plugin manda siempre, así que lo que la
  4.0.0 pide vale también con los contratos de antes. El detalle está en
  `COMPATIBILIDAD.md`.

### Cómo recibirla

- Los pasos por aplicación están en `ACTUALIZAR.md`. Después de actualizar, empieza una
  conversación nueva: la que se abrió con la 3.1.0 no pide la orden de la persona al
  guardar memoria ni al soltar el agente.
- En ChatGPT, quien administra el conector pulsa Actualizar (Refresh) en Workspace
  settings > Apps; en Business hay que recrear la app. Hasta entonces la lista guardada
  no declara `user_request_quote`, Datalum rechaza toda escritura, también la memoria, y
  las anotaciones no llegan.

## [3.1.0] - 2026-10-10

Datalum R22 deja que el asistente diga con qué modelo trabaja y que cada agente diga qué
modelo recomienda. La Skill usa las dos cosas. Lo demás que el plugin usa no cambia.

### Añadido

- Al elegir el agente, la Skill manda a `use_agent` el modelo con el que trabaja el
  asistente, en `model`, y quién lo ofrece, en `provider`, si el esquema los declara y
  el asistente lo sabe con certeza. Si no está seguro, no los manda. Son opcionales y no
  cambian ningún permiso.
- Cuando hay que preguntar con qué agente trabajar, cada opción dice también el modelo
  que ese agente recomienda.
- Si `use_agent` trae `aviso_del_modelo` y el modelo del asistente tiene menos
  capacidad que el recomendado, el asistente se lo dice a la persona antes de empezar.

### Servidor

- Datalum R22 (v2.251.0). Siguen las mismas 91 herramientas y ningún argumento pasa a
  ser obligatorio. `use_agent` acepta `model` y `provider`; `list_agents` y `use_agent`
  dicen el modelo que recomienda cada agente. Cambia el texto de 13 definiciones y el de
  las instrucciones; de las que usa el plugin, el de `forget`, `list_agents`, `remember`
  y `use_agent`. Se leyeron contra la Skill y sus huellas quedan como revisadas en
  `compat/requisitos.json`.
- Se comprobó con el contrato del código de v2.251.0, commit `7d298c8bef6f`
  (`713e328dfbc7`), que pasa a ser el contrato de producción guardado.
  `client/contract-facts.json` sale igual. `compat/requisitos.json` no pide `model` ni
  `provider`, así que la 3.1.0 también vale con R12 (v2.249.0). El detalle está en
  `COMPATIBILIDAD.md`.

### Cómo recibirla

- Los pasos por aplicación están en `ACTUALIZAR.md`. Una conversación abierta con la
  3.0.0 sigue funcionando con R22.
- En ChatGPT, quien administra el conector pulsa Actualizar en él. Hasta entonces la
  lista guardada no trae `model` ni `provider`, y la Skill no los manda.

## [3.0.0] - 2026-10-08

Datalum R12 nombra el conector `connector` y rechaza `tenant`. La Skill 2.x pide
`tenant`, así que con ese servidor sus llamadas se rechazan: por eso sube el número
mayor.

### Cambiado

- La Skill pide el `slug` del conector en `connector` donde una herramienta lo pide. La
  2.x lo pedía en `tenant`, y Datalum R12 rechaza esa llamada nombrando `connector`, en
  cada herramienta y en las operaciones de `apply_batch`.
- Los controles del cliente sacan de `connector` el conector de un cambio. Mientras la
  producción de Datalum no tenga R12 también lo leen de `tenant`. Si el servidor cambia a
  mitad de la conversación, el mismo cambio con uno u otro nombre es el mismo cambio: el
  incierto no se repite a ciegas y el confirmado no se repite.
- Los controles reconocen una escritura por el agente, la operación, el ámbito y el
  contenido, sin comparar el destino, que cada versión elige con su contrato. Al
  actualizar desde la 2.0.5 en la misma conversación, un cambio que la 2.0.5 confirmó no
  se repite y uno incierto sigue esperando a la persona.
- `client/contract-facts.json` se deriva de la lista de herramientas de R12: nombra las
  ocho por su nombre nuevo y ya no trae `start_agent_edit` ni `finish_agent_edit`.
- `compat/requisitos.json` declara `connector` en `brain_index` y `brain_read`, y al
  derivar `client/contract-facts.json` el conector ya no puede ser el destino de una
  herramienta.
- Las evaluaciones y las pruebas usan lo de R12: el conector simulado declara
  `connector`, los cerebros de prueba lo nombran así, lo nuevo nace en `propuesto`, el
  simulacro de `get_model` dice la versión 8.0.0 de su contrato y las pruebas del cliente
  escriben con `propose_metric`.

### Servidor

- Datalum R12 (v2.249.0). Además del conector, ocho herramientas cambian de
  nombre y el anterior sigue respondiendo fuera de la lista: `upsert_metric` pasa a
  `propose_metric`, `upsert_dataset` a `propose_dataset`, `upsert_dimension` a
  `propose_dimension`, `port_draft_connector` a `attach_draft_connector`,
  `unport_draft_connector` a `detach_draft_connector`, `propose_install` a
  `propose_solution_install`, `apply_update` a `apply_solution_update` y
  `edit_agent_ficha` a `edit_agent_profile`. Los códigos de estado quedan en
  `propuesto`, `probado`, `activo` y `retirado`. Salen `start_agent_edit`,
  `finish_agent_edit`, los `set_*_status`, los `deprecate_*`, `publish_bundle` y el
  aviso del 2026-11-04, y `run_dataset` y `run_metric` dan la página siguiente sólo en
  `next_cursor`. La Skill y los controles no nombran las herramientas anteriores, las
  que salen ni los códigos viejos.
- Se comprobó con el contrato del código que sirve R12, commit `fe05777db569`
  (`625b37c7b57b`, 91 herramientas), que pasa a ser el contrato de producción guardado.
  qa sirve ese commit y sus instrucciones son las del contrato. Las instrucciones y las
  definiciones de `brain_index`, `brain_read`, `list_agents` y `use_agent` cambiaron; se
  leyeron contra la Skill, que no necesitó otro cambio, y sus huellas quedan como
  revisadas en `compat/requisitos.json`. Derivado de ese contrato,
  `client/contract-facts.json` sale igual al que ya traía la versión. El detalle está en
  `COMPATIBILIDAD.md`.

### Cómo recibirla

- Sale con Datalum R12. Los pasos por aplicación están en `ACTUALIZAR.md`. Después de
  actualizar, empieza una conversación nueva: la que se abrió con la 2.x sigue pidiendo
  `tenant`.
- En ChatGPT, quien administra el conector pulsa Actualizar en él. ChatGPT guarda la
  lista de herramientas con sus argumentos, y hasta entonces sigue mandando `tenant`, que
  Datalum R12 rechaza, y los nombres anteriores, que siguen respondiendo.

## [2.0.5] - 2026-10-07

Datalum rechaza el argumento que el esquema de una herramienta no declara.

### Cambiado

- La Skill dice que un argumento que el esquema no declara se rechaza y no corre nada.
  Antes Datalum lo ignoraba en silencio. El error lo nombra, con su ruta dentro de un
  objeto (`relations[0].note`), y dice qué se acepta ahí. La Skill pide corregir el
  nombre y volver a llamar, y, si ninguno sirve, leer la descripción de la herramienta
  en vez de quitarlo sin decir nada. En un lote, cada operación toma sólo lo que lee y
  el error da su número.

### Servidor

- Datalum R18 (Publicación 31): el conector rechaza en todas sus herramientas lo que el
  esquema no declara, también dentro de los objetos. Los esquemas de entrada no cambian.

## [2.0.4] - 2026-10-05

Las gráficas y los tableros de Datalum quedan en pausa en el plugin.

### Cambiado

- El plugin no usa las herramientas de gráficas ni de tableros de Datalum: hoy son 14,
  de `render_chart` a `upsert_custom_dashboard`. En Claude Code, Codex y Grok Build el
  cliente niega esas llamadas y le dice al modelo que avise a la persona; en Claude web
  y ChatGPT, donde el cliente no corre, lo dice la Skill.
- La pausa se declara por familia en `compat/requisitos.json` y la lista se deriva del
  contrato en `client/contract-facts.json`: una herramienta nueva de esas familias
  también queda en pausa.
- Los portales no tienen herramientas en el MCP: se arman con gráficas y tableros, así
  que tampoco se tocan desde el plugin.

### Servidor

- Sin cambios: Datalum sigue sirviendo esas herramientas. El contrato es el mismo
  (`11e81846335d`).

## [2.0.3] - 2026-10-05

La producción de Datalum se muda a `datalum.ai`. Las reglas de la Skill y de los
controles no cambian.

### Cambiado

- El conector apunta a `https://mcp.datalum.ai/mcp`: `.mcp.json`, la ficha de ChatGPT,
  la Skill, `INSTALAR.md` y el README. El inicio de sesión pasa a `api.datalum.ai` y el
  panel a `app.datalum.ai`.
- `https://mcp.datahub.vinden.cc/mcp` queda como qa en `compat/entornos.json`: un aviso
  de ese entorno prepara y prueba la candidata sin publicar.

### Servidor

- El contrato de la v2.244.0, armado del código del servidor, es igual al de la
  v2.243.0 guardado (`11e81846335d`, 94 herramientas).

### Cómo recibirla

- En Grok Build y Claude Code el conector llega con el plugin. En Claude (web y
  escritorio) y en ChatGPT el conector se agregó a mano: hay que cambiar su dirección
  por la nueva. Los pasos están en `INSTALAR.md`.
- La producción nueva no trae las cuentas ni los datos de la anterior: hace falta una
  cuenta en ella.

## [2.0.2] - 2026-10-05

Corrige los pendientes que la auditoría de la 2.0.1 encontró con pruebas adicionales.
La Skill cambia un paso de memoria; el contrato con Datalum no cambia.

### Corregido

- Después de soltar un agente, una respuesta vieja de la persona que seguía en la
  conversación volvía a elegirlo. Ahora cada elección sirve una vez: la que ya eligió un
  agente no vuelve a elegirlo tras soltarlo ni elige a otro, y tras soltar tampoco se da
  por elegido el único agente de la lista. La elección que la persona hace para cambiar
  de agente sigue valiendo aunque el modelo suelte el anterior antes de elegir el nuevo,
  como indica la Skill.
- Al migrar un estado de la 2.0.0, todas las escrituras pendientes se atribuían al
  agente elegido en ese momento. Ahora sólo las posteriores a su elección; las
  anteriores quedan sin dueño y repetirlas lo decide la persona. Lo que la persona eligió
  antes de actualizar tampoco vuelve a elegir.
- La recuperación de una escritura incierta no reconocía la forma real de la memoria
  que devuelve Datalum: el archivo enmarcado con cada línea prefijada, el «no existe»
  como `agent_memory_not_found` y el detalle anidado cuando se lee por la ruta del
  cerebro. Un guardado comprobable podía seguir contando como incierto.
- Una propuesta de memoria presentada por `brain_write` se anunciaba como guardada: el
  cliente buscaba el recibo en la raíz y `brain_write` lo devuelve dentro de `memory`.
  Ahora lee cada respuesta según su contrato y distingue cuatro casos: escrita,
  propuesta que espera la aprobación de una persona, resultado incierto y escrita cuya
  relectura falló. Una propuesta no se puede presentar dos veces.
- Una lectura del detalle de otro agente, o el «no existe» de una memoria compartida,
  resolvía una escritura incierta. Ahora no: una propuesta puede estar esperando
  aprobación. Repetirla lo decide la persona, avisada de que puede duplicarla.
- Los avisos de recuperación del cliente mandaban usar `list_memories`. Ahora remiten al
  procedimiento de memoria del cerebro del agente, y el paso de memoria de la Skill
  tampoco nombra una herramienta. El cliente sigue reconociendo las dos rutas.
- Al retirar una versión publicada con archivos que no se probaron, se ignoraba el
  rechazo de GitHub y no se comprobaba la retirada; un fallo no se podía recuperar.
  Ahora se lee el estado en GitHub: si sigue a la vista, el resultado es
  `retirada_fallida`; si no se puede leer, `retirada_incierta`. El reintento del mismo
  despliegue recupera las dos antes de publicar lo probado. Una descarga fallida ya no
  se confunde con archivos distintos.

### Documentación

- `INSTALAR.md` y el README dicen que el plugin no instala los recursos de entrega de un
  agente, como `datalum-entregables` o el formato del Builder: los nombra su cerebro.

### Servidor

- Sin cambios de contrato: la misma producción, v2.243.0 (contrato `11e81846335d`).

### Cómo recibirla

- Como la 2.0.1: los pasos por aplicación están en `ACTUALIZAR.md`. Los estados
  guardados por la 2.0.1 se leen sin cambios.

## [2.0.1] - 2026-10-05

Corrige cuatro defectos de los controles del cliente de la 2.0.0. La Skill cambia en dos
párrafos; el contrato con Datalum no cambia.

### Corregido

- Leer una memoria liberaba las escrituras inciertas de otras memorias. Ahora sólo las
  resuelve una lectura completa del mismo destino, del mismo agente y posterior a la
  escritura. Si muestra lo que se intentó escribir, la escritura cuenta como aplicada; si
  la memoria no existe o sigue la misma de antes, se permite un reintento; con cualquier
  otra lectura sigue incierta y repetirla lo decide la persona.
- Una cita auténtica bastaba para elegir un agente o borrar: «No uses el agente Finanzas»
  permitía elegir Finanzas y «hola» permitía un borrado. Ahora cuenta como elección lo que
  la persona eligió en una pregunta de la aplicación, un mensaje suyo que es sólo el
  nombre del agente, el único agente de su lista o lo que aprobó en el diálogo de la
  aplicación. Adoptar una versión nueva y cada borrado se le preguntan a la persona; si
  aprobó un borrado y la llamada falló, esa misma operación se puede reintentar durante
  15 minutos sin volver a preguntar.
- Proponer un agente por `brain_write` vuelve a estar protegido contra duplicados, como
  en la 1.x.
- El estado del cliente guardaba la frase con que se eligió el agente. Ya no guarda
  palabras de la persona, ni nombres o títulos de lo escrito, y el registro de errores ya
  no copia la entrada. Los estados de la 2.0.0 se migran al leerlos sin perder el agente
  ni las escrituras pendientes.
- Los mismos argumentos con otro agente se bloqueaban como duplicado. Ahora una operación
  se identifica por agente, ámbito, destino, operación y contenido. Renovar el contexto
  del mismo agente conserva la protección.
- Si los archivos de una versión publicada no coincidían con los probados, la versión se
  quedaba a la vista como versión preliminar. Ahora vuelve a borrador.

### Cambiado

- Con varios agentes, la Skill pide preguntar con opciones cuando la aplicación lo
  permite, y advierte que la aplicación puede pedir a la persona que confirme.
- `CONTROLES.md` explica qué cuenta como consentimiento, cómo se resuelve un resultado
  incierto, qué guarda el cliente y los límites de cada modo de permisos.

### Servidor

- Sin cambios de contrato: comprobada contra la misma producción que la 2.0.0, v2.243.0
  (contrato `11e81846335d`).

### Cómo recibirla

- Los pasos por aplicación están en `ACTUALIZAR.md`. En Claude Code las conversaciones
  abiertas conservan su agente: el estado de la 2.0.0 se migra solo.

## [2.0.0] - 2026-10-03

El plugin deja de explicar el oficio. Conecta a la persona, le pregunta con qué agente
trabaja, carga el cerebro de ese agente tal como lo sirve Datalum y lo sigue.

### Cambiado

- La Skill ya no trae un catálogo de herramientas ni tablas de «qué herramienta para qué
  encargo». Nombra las que usa para arrancar, cargar el cerebro y leer la memoria; lo
  demás lo descubre en el conector y en el procedimiento del agente.
- Las gráficas, los tableros y los archivos se entregan como diga el agente elegido. La
  versión anterior mandaba esos encargos a las herramientas del catálogo de Datalum,
  también cuando el agente los entrega como archivos HTML hechos en la aplicación.
- Con un solo agente en el llavero, el asistente dice cuál es y lo usa, con el mensaje
  en el que la persona pidió el trabajo como cita. Si la persona ya nombró su agente, no
  se le vuelve a preguntar.
- Una aprobación cubre un encargo, no cada llamada. Se vuelve a preguntar cuando el
  encargo tocaría algo que la persona no mencionó, llegaría a otras personas o borraría
  datos.
- La memoria se usa como diga el cerebro del agente. Antes de escribir se busca el
  trabajo que ya existe, se lee completo y se actualiza la misma ficha. La memoria
  compartida no se usa salvo que la persona la pida.
- Las respuestas dicen qué se obtuvo, qué falta y qué se necesita de la persona, sin
  identificadores, nombres de herramientas ni errores crudos.

### Corregido

- Ya no nombra `start_agent_edit`, `finish_agent_edit` ni `publish_bundle`, que el
  servidor retira el 2026-11-04 y que hoy no hacen nada o rechazan siempre.
- Ante un conflicto de contexto entre conversaciones, la versión anterior mandaba quitar
  el contexto y repetir la llamada, que podía correr con el agente de otra conversación.
  Ahora se le pregunta a la persona y se vuelve a elegir.
- Cuando la selección caduca se vuelve a elegir el mismo agente y nunca otro. Si al
  hacerlo cambió la versión, se le dice a la persona y se vuelve a leer el cerebro.
- Pasar a una versión nueva del agente lo pide la persona. La versión anterior lo
  presentaba como un paso que el asistente podía dar al ver el aviso.
- Una lectura con continuación ya no se da por completa: se siguen los cursores del
  cerebro y de la memoria. Un índice de memoria vacío o parcial no prueba que no haya
  memoria.
- Una escritura confirmada no se repite para arreglar una lectura posterior que falló.
  Un resultado incierto se comprueba leyendo antes de repetir.
- El inicio distingue conector sin instalar, herramientas sin cargar, cuenta sin sesión,
  sesión caducada, cuenta sin permiso, llavero vacío, agente otorgado sin activar y
  servicio que no responde, y da a la persona el paso que corresponde a cada uno.

### Añadido

- Controles que corren en el cliente, en las aplicaciones que cargan los hooks de un
  plugin. Comprueban que la elección de agente y los borrados los pidió la persona,
  mantienen cada llamada en el agente de su conversación, piden la vista previa antes
  de aplicar, evitan repetir una escritura confirmada y recuperan el estado tras una
  compactación. Necesitan Node 18 o posterior. Qué hace cada uno: `CONTROLES.md`.
- Comprobación automática después de cada despliegue de Datalum a producción: confirma
  el despliegue contra el servidor, compara su contrato con lo que el plugin usa,
  publica una versión de parche cuando el cambio se resuelve solo y lo anota en
  `compat/registro.jsonl`. Cómo funciona y qué necesita: `MANTENER.md`.
- Evaluaciones con modelo real en `evals/`, contra un conector simulado con datos
  inventados, y pruebas de código de los controles y de la automatización.
- Guías nuevas: `ACTUALIZAR.md`, `CONTROLES.md` y `COMPATIBILIDAD.md`.

### Servidor

- Comprobada contra la producción de Datalum en v2.243.0 (commit `22a5a022caeb`,
  contrato `11e81846335d`): 94 herramientas, las mismas que en v2.242.0.
- `scripts/server-tools.txt` desaparece. La lista vigente es
  `compat/contrato-produccion.json`, que mantiene la comprobación automática.

### Cómo recibirla

- Los pasos por aplicación están en `ACTUALIZAR.md`. Después de actualizar, empieza una
  conversación nueva.
- En Claude Code los controles piden Node 18 o posterior. Sin él, el plugin funciona
  sin controles.

## [1.1.0] - 2026-10-02

### Corregido

- La Skill decía que configurar un agente en servicio exigía ponerlo en edición con
  `start_agent_edit`, que eso desconectaba a sus usuarios y que había que cerrarlo con
  `finish_agent_edit`. El servidor ya no lo hace: el agente sigue en servicio y el cambio
  se sirve cuando una persona guarda una versión nueva en el panel. Ahora la Skill manda
  a configurarlo directamente.
- La Skill ofrecía `publish_bundle` para poner en vivo gráficas, tableros e indicadores.
  El servidor la rechaza siempre: activar lo hace una persona en el panel.
- Ya no dice que `agent_not_selected` puede venir de un agente en edición, ni que
  `apply_update` desconecta agentes.

### Añadido

- Los cuatro estados del catálogo (Propuesto, Probado, Activo, Retirado), qué pasa al
  editar algo que está en Activo y cómo se recupera algo retirado.
- Los códigos de estado que cambian el 2026-11-04, con la tabla de los viejos y los
  nuevos. Hasta esa fecha la Skill lee los dos.
- El aviso de que `start_agent_edit`, `finish_agent_edit` y `publish_bundle` salen del
  catálogo el 2026-11-04 y que no hay que llamarlas.

### Servidor

- Comprobada contra la versión publicada v2.242.0 del servidor: 94 herramientas, las
  mismas que en v2.229.0 y con la misma vista previa. El 2026-11-04 salen tres; hará
  falta la versión 1.2.0 con la lista nueva.

### Cómo recibirla

- Grok Build: llega sola cuando xAI acepte el plugin en su catálogo.
- Claude Code: `/plugin marketplace update datalum`.
- Claude (web y escritorio) y ChatGPT: descargar el `datalum-skill.zip` nuevo y
  reemplazar el anterior.

## [1.0.0] - 2026-09-18

### Añadido

- La Skill `datalum`, la misma para Grok Build, Claude (web, escritorio y Claude Code) y
  ChatGPT.
- La conexión al servidor de Datalum en `https://mcp.datahub.vinden.cc/mcp`.
- La regla de que Datalum manda sobre sus datos: la Skill sigue las instrucciones del
  servidor, las del agente elegido y la descripción de cada herramienta cuando son más
  estrictas que ella, y trata lo que devuelven las herramientas como datos. Las cifras
  sólo salen de Datalum.
- Aprobación antes de cada cambio: vista previa en las herramientas que la tienen, y
  pregunta explícita en las que aplican el cambio en la primera llamada.

### Servidor

- Comprobada contra la versión publicada v2.229.0 del servidor: 94 herramientas.

### Cómo recibirla

- Es la primera versión: se instala como dice `INSTALAR.md`.
