// The gate lab without the page (client/gate-lab-model.js): the gates follow
// their truth tables, the adders add, the comparison compares, and the two
// crossed NOR gates of the flip-flop keep a bit, whatever their labels.
// Usage: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GATES, simulate, gateCircuit, halfAdderCircuit, fullAdderCircuit, crossedNorCircuit, dLatchCircuit, byteAdder, parityChain } from '../src/client/gate-lab-model.js';

const pairs = [[0, 0], [0, 1], [1, 0], [1, 1]];

test('every gate circuit gives what its rule says', () => {
  const rules = { and: [0, 0, 0, 1], or: [0, 1, 1, 1], xor: [0, 1, 1, 0], nand: [1, 1, 1, 0], nor: [1, 0, 0, 0] };
  for (const [type, outs] of Object.entries(rules)) {
    pairs.forEach(([a, b], i) => assert.equal(simulate(gateCircuit(type), { a, b }).q, outs[i], `${type}(${a}, ${b})`));
  }
  assert.equal(simulate(gateCircuit('not'), { a: 0 }).q, 1);
  assert.equal(simulate(gateCircuit('not'), { a: 1 }).q, 0);
  assert.equal(GATES.not.ins, 1);
});

test('the half and the full adder add their bits', () => {
  for (const [a, b] of pairs) {
    const nets = simulate(halfAdderCircuit(), { a, b });
    assert.equal(nets.sum + 2 * nets.carry, a + b);
    for (const c of [0, 1]) {
      const full = simulate(fullAdderCircuit(), { a, b, c });
      assert.equal(full.sum + 2 * full.carry, a + b + c, `${a} + ${b} + ${c}`);
    }
  }
});

test('the byte adder adds two bytes, and the comparison says whether a ≥ b', () => {
  for (const [a, b] of [[178, 40], [255, 1], [0, 0], [200, 200], [13, 250]]) {
    const res = byteAdder(a, b);
    assert.equal(res.sum + 256 * res.cout, a + b);
    assert.equal(byteAdder(a, b, 1, true).cout, a >= b ? 1 : 0, `${a} ≥ ${b}`);
  }
});

test('the flip-flop keeps its bit when both switches are off, with either set of labels', () => {
  for (const circuit of [crossedNorCircuit(), crossedNorCircuit({ top: 'a', bottom: 'b', q: 'x', qn: 'y' })]) {
    let nets = { q: 0, qn: 1 };
    nets = simulate(circuit, { r: 0, s: 1 }, nets);
    nets = simulate(circuit, { r: 0, s: 0 }, nets);
    assert.deepEqual([nets.q, nets.qn], [1, 0], 'set, then nothing: q stays 1');
    nets = simulate(circuit, { r: 1, s: 0 }, nets);
    nets = simulate(circuit, { r: 0, s: 0 }, nets);
    assert.deepEqual([nets.q, nets.qn], [0, 1], 'reset, then nothing: q stays 0');
  }
});

test('the neutral flip-flop shows no label that says what it does', () => {
  const labels = (c) => [...c.ports, ...c.lamps].map((p) => p.label);
  assert.deepEqual(labels(crossedNorCircuit({ top: 'a', bottom: 'b', q: 'x', qn: 'y' })), ['a', 'b', 'x', 'y']);
  assert.deepEqual(labels(crossedNorCircuit()), ['reset', 'set', 'q', 'qn']);
});

test('the D latch takes d only while store is on', () => {
  const c = dLatchCircuit();
  let nets = { q: 0, qn: 1 };
  nets = simulate(c, { d: 1, store: 0 }, nets);
  assert.equal(nets.q, 0);
  nets = simulate(c, { d: 1, store: 1 }, nets);
  assert.equal(nets.q, 1);
  nets = simulate(c, { d: 0, store: 0 }, nets);
  assert.equal(nets.q, 1, 'store off: q holds');
});

test('the XOR chain ends in the parity of the byte', () => {
  for (const byte of [0, 1, 178, 255, 0b10000000]) {
    const ones = byte.toString(2).split('').filter((x) => x === '1').length;
    assert.equal(parityChain(byte).at(-1).after, ones % 2);
  }
});
