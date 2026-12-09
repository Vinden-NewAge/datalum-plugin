'use strict';
// La memoria con carpetas (Datalum v2.324.0). Cada memoria vive en `temas`,
// `encargos/{encargo}` o `encargos/{encargo}/temas`, en la rama personal o en la
// compartida, con `agents/{slug}/` delante o sin él. El cliente tiene que reconocer
// esas rutas como memoria, no como la propuesta de un agente nuevo ni como un
// documento del cerebro, y tiene que seguir reconociendo la forma de antes,
// `memoria/{nombre}`, mientras producción sirva v2.323.0.
// Datos inventados con la forma de las respuestas de Datalum.

const test = require('node:test');
const assert = require('node:assert/strict');
const policy = require('../../client/policy');

const FACTS = {
  citas_humanas: { use_agent: 'user_choice_quote', remember: 'user_request_quote', forget: 'user_request_quote' },
  sin_selection_context: ['brain_import', 'list_agents'],
};
const T0 = Date.parse('2026-12-09T10:00:00Z');
const iso = (ms) => new Date(ms).toISOString();
const TIMEOUT = 'MCP error -32001: Request timed out';
const ID = '0b6f1a52-3c1e-4d2a-9f7e-1a2b3c4d5e6f';

const AVANCE = { kind: 'avance', title: 'Proyecto A · 2 de 3', body_md: '# Pasos\n- [x] Uno — @ana · 2026-12-09\n- [ ] Dos' };
const BLOCK = `# Proyecto A · 2 de 3\n\n${AVANCE.body_md}\n`;

function sealed() {
  const state = policy.newState('4.5.0');
  policy.postToolUse(state, 'list_agents', {}, { agents: [{ agentId: 'ag_ventas', name: 'Ventas' }], message: '' }, { now: T0, at: iso(T0) });
  const input = { agent: 'Ventas', user_choice_quote: 'Ventas' };
  policy.preToolUse(state, 'use_agent', input, FACTS, { now: T0 + 500, human: [] });
  policy.postToolUse(
    state,
    'use_agent',
    input,
    { operating_as: 'operando como Ventas v1', selection_context: 'ctx-1', agent: { id: 'ag_ventas', name: 'Ventas', version: 1, herramientasRetiradas: [] }, memory: { text: '' } },
    { now: T0 + 1000, at: iso(T0 + 1000), server: 'plugin_datalum_datalum' }
  );
  return state;
}

const pre = (state, tool, input, ctx) => policy.preToolUse(state, tool, input, FACTS, Object.assign({ now: T0 + 10000, mode: 'default' }, ctx));
const op = (state, tool, input) => policy.operation(state, tool, input, FACTS);
const write = (conceptId) => Object.assign({ concept_id: conceptId, user_request_quote: 'guarda el avance' }, AVANCE);
// El detalle de una memoria como lo sirve Datalum desde v2.324.0, con su carpeta.
const detail = (folder, extra) =>
  Object.assign({ mode: 'detail', agent_id: 'ag_ventas', memory_id: 'mem-2', kind: 'avance', scope: 'personal', folder, state: 'viva', title: AVANCE.title, block: BLOCK }, extra || {});
const missing = () => ({ isError: true, content: [{ type: 'text', text: JSON.stringify({ code: 'agent_memory_not_found', category: 'not_found', retryable: false }) }] });

// Una escritura que se quedó sin respuesta: queda incierta hasta que una lectura la resuelva.
function uncertain(tool, input) {
  const state = sealed();
  assert.equal(pre(state, tool, input, { now: T0 + 2000 }).decision, 'pass');
  policy.postToolUseFailure(state, tool, input, TIMEOUT, { now: T0 + 3000 }, FACTS);
  return state;
}

const repeat = (state, tool, input) => pre(state, tool, input, { now: T0 + 12000 });

// ── Qué rutas son memoria ───────────────────────────────────────────────────────
test('brain_write sobre un tema es una escritura de memoria, con y sin agents/{slug}/', () => {
  const state = sealed();
  for (const conceptId of ['agents/ventas/memoria/temas/proyecto_a', 'memoria/temas/proyecto_a']) {
    const o = op(state, 'brain_write', write(conceptId));
    assert.equal(o.kind, 'memory', conceptId);
    assert.equal(o.op, 'memoria.escribir', conceptId);
    assert.equal(o.scope, 'personal', conceptId);
  }
  for (const conceptId of ['agents/ventas/memoria-compartida/temas/moneda', 'memoria-compartida/temas/moneda']) {
    const o = op(state, 'brain_write', write(conceptId));
    assert.equal(o.kind, 'memory', conceptId);
    assert.equal(o.scope, 'compartida', conceptId);
  }
});

test('un tema escrito por brain_write, por remember y por la forma de antes es el mismo destino', () => {
  const state = sealed();
  const temas = op(state, 'brain_write', write('agents/ventas/memoria/temas/proyecto_a')).targetKey;
  assert.equal(op(state, 'brain_write', write('memoria/temas/proyecto_a')).targetKey, temas);
  assert.equal(op(state, 'brain_write', write('agents/ventas/memoria/proyecto_a')).targetKey, temas, 'la forma de v2.323.0');
  assert.equal(op(state, 'remember', Object.assign({ slug: 'proyecto_a' }, AVANCE)).targetKey, temas);
});

test('brain_write guarda el nombre convertido tal cual llega, también con .md', () => {
  // Al escribir, Datalum convierte el último segmento sin quitarle `.md`: `x.md` queda
  // `x_md`. Al leer sí lo quita. El destino de la escritura es el que guarda Datalum.
  const state = sealed();
  const conMd = op(state, 'brain_write', write('memoria/temas/proyecto_a.md')).targetKey;
  assert.equal(conMd, op(state, 'remember', Object.assign({ slug: 'proyecto_a_md' }, AVANCE)).targetKey);
  assert.notEqual(conMd, op(state, 'remember', Object.assign({ slug: 'proyecto_a' }, AVANCE)).targetKey);
  assert.equal(op(state, 'brain_write', write('memoria/proyecto_a.md')).targetKey, conMd, 'la forma de antes, igual');
});

test('el mismo nombre en otra carpeta es otro destino', () => {
  const state = sealed();
  const tema = op(state, 'brain_write', write('memoria/temas/proyecto_a')).targetKey;
  const encargo = op(state, 'brain_write', write('memoria/encargos/cierre/proyecto_a')).targetKey;
  const temaDelEncargo = op(state, 'brain_write', write('memoria/encargos/cierre/temas/proyecto_a')).targetKey;
  assert.equal(new Set([tema, encargo, temaDelEncargo]).size, 3);
  // La compartida con el mismo nombre también es otra.
  assert.notEqual(op(state, 'brain_write', write('memoria-compartida/temas/proyecto_a')).targetKey, tema);
});

test('memoria/encargos/temas/{nombre} es del encargo «temas», no un tema', () => {
  const state = sealed();
  const ambigua = op(state, 'brain_write', write('memoria/encargos/temas/proyecto_a')).targetKey;
  assert.notEqual(ambigua, op(state, 'brain_write', write('memoria/temas/proyecto_a')).targetKey);
  assert.equal(ambigua, op(state, 'brain_write', write('agents/ventas/memoria/encargos/temas/proyecto_a')).targetKey);
  assert.equal(ambigua, op(state, 'forget', { memory: 'encargos/temas/proyecto_a' }).targetKey.replace('memoria.retirar', 'memoria.escribir'));
});

test('una ruta de la memoria que no nombra una memoria no pasa por un agente nuevo', () => {
  const state = sealed();
  for (const conceptId of ['agents/ventas/memoria', 'memoria/encargos/cierre', `memoria/${ID}`]) {
    const o = op(state, 'brain_write', write(conceptId));
    assert.equal(o.kind, 'memory', conceptId);
    assert.notEqual(o.op, 'agente.proponer', conceptId);
  }
  assert.equal(op(state, 'brain_write', write('agents/auditor/agente')).op, 'agente.proponer');
});

test('leer una memoria con carpeta no cuenta como leer un documento del cerebro', () => {
  const state = sealed();
  for (const conceptId of [
    'agents/ventas/memoria/temas/proyecto_a',
    'memoria/encargos/cierre/proyecto_a',
    'agents/ventas/memoria-compartida/encargos/cierre/temas/moneda',
    `agents/ventas/memoria/${ID}`,
  ]) {
    policy.postToolUse(state, 'brain_read', { concept_id: conceptId }, { concept_id: conceptId, memory: detail('temas') }, { now: T0 + 5000 });
  }
  assert.deepEqual(state.reads, {});
  policy.postToolUse(state, 'brain_read', { concept_id: 'agents/ventas/formato' }, { body: 'x' }, { now: T0 + 5000 });
  assert.deepEqual(Object.keys(state.reads), ['agents/ventas/formato']);
});

// ── La memoria compartida ───────────────────────────────────────────────────────
test('la memoria compartida con carpeta la autoriza la persona, con y sin agents/{slug}/', () => {
  for (const conceptId of ['agents/ventas/memoria-compartida/temas/moneda', 'memoria-compartida/temas/moneda']) {
    const state = sealed();
    const verdict = pre(state, 'brain_write', write(conceptId));
    assert.equal(verdict.decision, 'ask', conceptId);
    assert.match(verdict.reason, /todas las personas/);
  }
});

test('que una compartida con carpeta no exista no prueba que la propuesta no se presentó', () => {
  const conceptId = 'agents/ventas/memoria-compartida/temas/moneda';
  const state = sealed();
  pre(state, 'brain_write', write(conceptId), { now: T0 + 2000, toolUseId: 'toolu_c' });
  policy.postToolUseFailure(state, 'brain_write', write(conceptId), TIMEOUT, { now: T0 + 3000, toolUseId: 'toolu_c' }, FACTS);
  assert.ok(Object.values(state.ops).some((r) => r.status === 'uncertain'));
  policy.postToolUse(state, 'brain_read', { concept_id: 'memoria-compartida/temas/moneda' }, missing(), { now: T0 + 4000 });
  const rec = Object.values(state.ops).find((r) => r.status === 'uncertain');
  assert.ok(rec, 'sigue incierta');
  assert.equal(rec.inconclusive, true, 'la lectura era de ese destino y no lo resolvió');
});

// ── Resolver una escritura incierta leyendo la memoria con carpeta ─────────────
test('la lectura por la ruta con carpeta resuelve la escritura de un tema', () => {
  for (const conceptId of ['agents/ventas/memoria/temas/proyecto_a', 'memoria/temas/proyecto_a']) {
    const state = uncertain('brain_write', write('agents/ventas/memoria/temas/proyecto_a'));
    policy.postToolUse(state, 'brain_read', { concept_id: conceptId }, { concept_id: conceptId, memory: detail('temas') }, { now: T0 + 5000 });
    const verdict = repeat(state, 'brain_write', write('agents/ventas/memoria/temas/proyecto_a'));
    assert.equal(verdict.decision, 'deny', conceptId);
    assert.match(verdict.reason, /already confirmed/, conceptId);
  }
});

test('list_memories con el nombre solo o con temas/ lee el mismo tema', () => {
  for (const memory of ['proyecto_a', 'temas/proyecto_a', ' temas/proyecto_a.md ']) {
    const state = uncertain('remember', Object.assign({ slug: 'proyecto_a' }, AVANCE));
    policy.postToolUse(state, 'list_memories', { memory }, detail('temas'), { now: T0 + 5000 });
    const verdict = repeat(state, 'remember', Object.assign({ slug: 'proyecto_a' }, AVANCE));
    assert.equal(verdict.decision, 'deny', memory);
    assert.match(verdict.reason, /already confirmed/, memory);
  }
});

test('la ruta con el segmento de la persona lee su tema', () => {
  const state = uncertain('remember', Object.assign({ slug: 'proyecto_a' }, AVANCE));
  policy.postToolUse(state, 'brain_read', { concept_id: 'agents/ventas/memoria/ana/temas/proyecto_a' }, { memory: detail('temas') }, { now: T0 + 5000 });
  const verdict = repeat(state, 'remember', Object.assign({ slug: 'proyecto_a' }, AVANCE));
  assert.equal(verdict.decision, 'deny');
  assert.match(verdict.reason, /already confirmed/);
});

test('la forma de antes sigue resolviendo mientras producción sirva la memoria sin carpetas', () => {
  // v2.323.0: se escribe y se lee por `memoria/{nombre}`, y el detalle no trae carpeta.
  const state = uncertain('brain_write', write('agents/ventas/memoria/proyecto_a'));
  const served = detail(undefined);
  delete served.folder;
  policy.postToolUse(state, 'brain_read', { concept_id: 'agents/ventas/memoria/proyecto_a' }, { memory: served }, { now: T0 + 5000 });
  assert.match(repeat(state, 'brain_write', write('agents/ventas/memoria/proyecto_a')).reason, /already confirmed/);
});

test('una escritura con la forma de antes se resuelve con la ruta nueva tras el despliegue', () => {
  const state = uncertain('brain_write', write('memoria/proyecto_a'));
  policy.postToolUse(state, 'brain_read', { concept_id: 'memoria/temas/proyecto_a' }, { memory: detail('temas') }, { now: T0 + 5000 });
  assert.match(repeat(state, 'brain_write', write('memoria/proyecto_a')).reason, /already confirmed/);
});

test('si el tema no existe, no se aplicó: un reintento', () => {
  const state = uncertain('brain_write', write('memoria/temas/proyecto_a'));
  policy.postToolUseFailure(state, 'brain_read', { concept_id: 'memoria/temas/proyecto_a' }, JSON.stringify({ code: 'agent_memory_not_found', category: 'not_found', retryable: false }), { now: T0 + 5000 }, FACTS);
  assert.equal(repeat(state, 'brain_write', write('memoria/temas/proyecto_a')).decision, 'pass');
});

test('leer el mismo nombre en un encargo no resuelve la escritura de un tema', () => {
  const reads = [
    (s) => policy.postToolUseFailure(s, 'brain_read', { concept_id: 'memoria/encargos/cierre/proyecto_a' }, JSON.stringify({ code: 'agent_memory_not_found', category: 'not_found', retryable: false }), { now: T0 + 5000 }, FACTS),
    (s) => policy.postToolUseFailure(s, 'list_memories', { memory: 'encargos/cierre/temas/proyecto_a' }, JSON.stringify({ code: 'agent_memory_not_found', category: 'not_found', retryable: false }), { now: T0 + 5000 }, FACTS),
    // La ruta ambigua es del encargo «temas».
    (s) => policy.postToolUseFailure(s, 'brain_read', { concept_id: 'agents/ventas/memoria/encargos/temas/proyecto_a' }, JSON.stringify({ code: 'agent_memory_not_found', category: 'not_found', retryable: false }), { now: T0 + 5000 }, FACTS),
  ];
  for (const read of reads) {
    const state = uncertain('remember', Object.assign({ slug: 'proyecto_a' }, AVANCE));
    read(state);
    const verdict = repeat(state, 'remember', Object.assign({ slug: 'proyecto_a' }, AVANCE));
    assert.equal(verdict.decision, 'deny', 'sigue incierta: hay que leer el tema');
    assert.match(verdict.reason, /not known/);
  }
});

test('un detalle de otra carpeta no resuelve la escritura de un tema', () => {
  const state = uncertain('remember', Object.assign({ slug: 'proyecto_a' }, AVANCE));
  policy.postToolUse(state, 'list_memories', { memory: 'proyecto_a' }, detail('encargos/cierre'), { now: T0 + 5000 });
  assert.equal(repeat(state, 'remember', Object.assign({ slug: 'proyecto_a' }, AVANCE)).decision, 'ask', 'sigue incierta y decide la persona');
});

test('una lectura por identificador o con un nombre que Datalum no busca no resuelve nada', () => {
  const reads = [
    (s) => policy.postToolUseFailure(s, 'brain_read', { concept_id: `agents/ventas/memoria/${ID}` }, JSON.stringify({ code: 'agent_memory_not_found', category: 'not_found', retryable: false }), { now: T0 + 5000 }, FACTS),
    (s) => policy.postToolUseFailure(s, 'list_memories', { memory: 'Proyecto A' }, JSON.stringify({ code: 'agent_memory_not_found', category: 'not_found', retryable: false }), { now: T0 + 5000 }, FACTS),
    (s) => policy.postToolUseFailure(s, 'brain_read', { concept_id: 'memoria/temas/Proyecto A' }, JSON.stringify({ code: 'agent_memory_not_found', category: 'not_found', retryable: false }), { now: T0 + 5000 }, FACTS),
  ];
  for (const read of reads) {
    const state = uncertain('remember', Object.assign({ slug: 'proyecto_a' }, AVANCE));
    read(state);
    assert.equal(repeat(state, 'remember', Object.assign({ slug: 'proyecto_a' }, AVANCE)).decision, 'deny');
  }
});

test('olvidar con el nombre solo o con temas/ apunta al mismo tema', () => {
  const state = sealed();
  assert.equal(op(state, 'forget', { memory: 'proyecto_a' }).targetKey, op(state, 'forget', { memory: 'temas/proyecto_a' }).targetKey);
  assert.notEqual(op(state, 'forget', { memory: 'proyecto_a' }).targetKey, op(state, 'forget', { memory: 'encargos/cierre/proyecto_a' }).targetKey);
});
