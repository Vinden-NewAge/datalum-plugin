'use strict';
// Las lecturas por tramos de Datalum v2.326.0. `brain_read` corta también una memoria, y lo
// que dice del tramo (`offset`, `next_offset`, `truncado`, `file_hash`) va junto al detalle,
// no dentro de él. Una lectura por tramos no comprueba una escritura incierta, igual que una
// lectura cortada de antes. La continuación se pide con la huella del archivo, y el cliente
// la repite al avisar del corte, también el de una memoria, y al recuperar el hilo.
// Datos inventados con la forma de las respuestas de Datalum.

const test = require('node:test');
const assert = require('node:assert/strict');
const policy = require('../../client/policy');

const FACTS = {
  citas_humanas: { use_agent: 'user_choice_quote', remember: 'user_request_quote', forget: 'user_request_quote' },
  sin_selection_context: ['brain_import', 'list_agents'],
};
const T0 = Date.parse('2026-12-10T10:00:00Z');
const iso = (ms) => new Date(ms).toISOString();
const TIMEOUT = 'MCP error -32001: Request timed out';
const RUTA = 'agents/ventas/memoria/temas/proyecto_a';
const HUELLA = '3f9a0c1b2d4e5f60';

const AVANCE = { kind: 'avance', title: 'Proyecto A · 2 de 3', slug: 'proyecto_a', body_md: '# Pasos\n- [x] Uno — @ana · 2026-12-10\n- [ ] Dos' };
const ANTES = '# Pasos\n- [ ] Uno\n- [ ] Dos';
const framed = (text) => ['--- archivo ---', ...`# ${AVANCE.title}\n\n${text}`.split('\n').map((l) => `| ${l}`), '--- fin del archivo ---'].join('\n');

function sealed() {
  const state = policy.newState('4.6.0');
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

// El detalle de una memoria por la ruta del cerebro: anidado en `memory`, y desde v2.326.0
// con el tramo al lado.
const detail = (id, text) => ({ mode: 'detail', agent_id: 'ag_ventas', memory_id: id, kind: 'avance', scope: 'personal', folder: 'temas', state: 'viva', title: AVANCE.title, block: framed(text) });
const leida = (id, text, tramo) => Object.assign({ concept_id: RUTA, memory: detail(id, text) }, tramo || {});
const COMPLETA = { bytes_totales: 120, bytes_servidos: 120, offset: 0, next_offset: null, truncado: false, file_hash: null };
const PRIMER_TRAMO = { bytes_totales: 9000, bytes_servidos: 8192, offset: 0, next_offset: 8192, truncado: true, file_hash: HUELLA };
const ULTIMO_TRAMO = { bytes_totales: 9000, bytes_servidos: 808, offset: 8192, next_offset: null, truncado: false, file_hash: null };

const pre = (state, tool, input, now) => policy.preToolUse(state, tool, input, FACTS, { now, mode: 'default' });
const escribir = () => Object.assign({ user_request_quote: 'guarda el avance' }, AVANCE);

// La memoria se leyó antes de escribir (su id queda visto) y la escritura se quedó sin respuesta.
function inciertaSobreLaDeAntes() {
  const state = sealed();
  policy.postToolUse(state, 'brain_read', { concept_id: RUTA }, leida('mem-1', ANTES, COMPLETA), { now: T0 + 1500 });
  assert.equal(pre(state, 'remember', escribir(), T0 + 2000).decision, 'pass');
  policy.postToolUseFailure(state, 'remember', escribir(), TIMEOUT, { now: T0 + 3000 }, FACTS);
  return state;
}

const repetir = (state) => pre(state, 'remember', escribir(), T0 + 12000);

// ── Una memoria leída por tramos ────────────────────────────────────────────────
test('el primer tramo de la memoria de antes no da la escritura por no aplicada', () => {
  // Leída entera, la misma memoria con el mismo id diría que la escritura no se aplicó y
  // dejaría un reintento. Un tramo no es la memoria entera: la deja incierta.
  const state = inciertaSobreLaDeAntes();
  policy.postToolUse(state, 'brain_read', { concept_id: RUTA, max_bytes: 8192 }, leida('mem-1', ANTES, PRIMER_TRAMO), { now: T0 + 5000 });
  const rec = Object.values(state.ops).find((r) => r.status === 'uncertain');
  assert.ok(rec, 'sigue incierta');
  assert.equal(rec.inconclusive, true);
  assert.equal(repetir(state).decision, 'ask', 'repetirla lo decide la persona');
});

test('el último tramo, aunque traiga el cuerpo escrito, no da la escritura por aplicada', () => {
  const state = inciertaSobreLaDeAntes();
  policy.postToolUse(state, 'brain_read', { concept_id: RUTA, offset: 8192, file_hash: HUELLA }, leida('mem-2', AVANCE.body_md, ULTIMO_TRAMO), { now: T0 + 5000 });
  assert.ok(Object.values(state.ops).some((r) => r.status === 'uncertain'), 'sigue incierta');
  assert.equal(repetir(state).decision, 'ask');
});

test('la memoria leída entera, con el tramo al lado, resuelve la escritura', () => {
  const aplicada = inciertaSobreLaDeAntes();
  policy.postToolUse(aplicada, 'brain_read', { concept_id: RUTA }, leida('mem-2', AVANCE.body_md, COMPLETA), { now: T0 + 5000 });
  const verdict = repetir(aplicada);
  assert.equal(verdict.decision, 'deny');
  assert.match(verdict.reason, /already confirmed/);

  const noAplicada = inciertaSobreLaDeAntes();
  policy.postToolUse(noAplicada, 'brain_read', { concept_id: RUTA }, leida('mem-1', ANTES, COMPLETA), { now: T0 + 5000 });
  assert.equal(repetir(noAplicada).decision, 'pass', 'sigue la de antes: un reintento');
});

test('un corte dentro del detalle sigue dejándola incierta, como en la 4.5.1', () => {
  const state = inciertaSobreLaDeAntes();
  const cortada = Object.assign(detail('mem-2', AVANCE.body_md), { truncado: true, next_offset: 8192 });
  policy.postToolUse(state, 'brain_read', { concept_id: RUTA }, { concept_id: RUTA, memory: cortada }, { now: T0 + 5000 });
  assert.ok(Object.values(state.ops).some((r) => r.status === 'uncertain'), 'sigue incierta');
  assert.equal(repetir(state).decision, 'ask');
});

test('el tramo de una memoria avisa de que no está completa, sin contarla como documento leído', () => {
  const state = sealed();
  const first = policy.postToolUse(state, 'brain_read', { concept_id: RUTA, max_bytes: 8192 }, leida('mem-1', ANTES, PRIMER_TRAMO), { now: T0 + 2000 });
  assert.match(first.context, new RegExp(`${RUTA}\` is not complete yet: continue with offset 8192 and file_hash "${HUELLA}"`));
  assert.deepEqual(state.reads, {});

  const rest = policy.postToolUse(state, 'brain_read', { concept_id: RUTA, offset: 8192, file_hash: HUELLA }, leida('mem-1', ANTES, ULTIMO_TRAMO), { now: T0 + 3000 });
  assert.equal(rest.context, null);
  const entera = policy.postToolUse(state, 'brain_read', { concept_id: RUTA }, leida('mem-1', ANTES, COMPLETA), { now: T0 + 4000 });
  assert.equal(entera.context, null);
  assert.deepEqual(state.reads, {});
});

test('con un servidor anterior, sin tramo al lado, la lectura resuelve como antes', () => {
  const state = inciertaSobreLaDeAntes();
  policy.postToolUse(state, 'brain_read', { concept_id: RUTA }, { concept_id: RUTA, memory: detail('mem-2', AVANCE.body_md) }, { now: T0 + 5000 });
  assert.match(repetir(state).reason, /already confirmed/);
});

// ── La continuación de un documento lleva la huella del archivo ────────────────
test('el aviso del corte y el hilo recuperado piden el tramo con su file_hash', () => {
  const state = sealed();
  const doc = 'agents/ventas/reglas';
  const first = policy.postToolUse(state, 'brain_read', { concept_id: doc }, { body: '…', truncado: true, next_offset: 8192, file_hash: HUELLA }, { now: T0 + 2000 });
  assert.match(first.context, new RegExp(`continue with offset 8192 and file_hash "${HUELLA}" before relying on it`));
  assert.equal(state.reads[doc].file_hash, HUELLA);
  assert.match(policy.resumeContext(state), new RegExp(`agents/ventas/reglas \\(continue at offset 8192 with file_hash "${HUELLA}"\\)`));

  const rest = policy.postToolUse(state, 'brain_read', { concept_id: doc, offset: 8192, file_hash: HUELLA }, { body: '…', truncado: false, next_offset: null, file_hash: null }, { now: T0 + 3000 });
  assert.equal(rest.context, null);
  assert.deepEqual(state.reads[doc], { complete: true, next_offset: null });
});

test('sin file_hash en la respuesta, la continuación es sólo el offset', () => {
  const state = sealed();
  const first = policy.postToolUse(state, 'brain_read', { concept_id: 'agents/ventas/reglas' }, { body: '…', truncado: true, next_offset: 8192 }, { now: T0 + 2000 });
  assert.match(first.context, /continue with offset 8192 before relying on it/);
  assert.doesNotMatch(first.context, /file_hash/);
  assert.doesNotMatch(policy.resumeContext(state), /file_hash/);
});
