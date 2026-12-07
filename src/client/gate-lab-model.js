// The gate lab without the page (client/gate-lab.js): the gates, a small
// simulation over a net list, and the circuits of the stations with the
// layout they are drawn in. A gate reads nets and writes one net; the
// simulation repeats until nothing flips any more, which is how the feedback
// of the flip-flop comes to rest. Taken over from the LiFi concept demos
// (gate-lab).
//
// Labels in the circuits are keys: single letters (a, b, set, reset) are
// shown as they are, the others (sum, carry, out, …) are looked up in the
// labels of the page.

/** The gates: their rule and the number of inputs. */
export const GATES = {
  and: { fn: (a, b) => a & b, ins: 2 },
  or: { fn: (a, b) => a | b, ins: 2 },
  xor: { fn: (a, b) => a ^ b, ins: 2 },
  not: { fn: (a) => 1 - a, ins: 1 },
  nand: { fn: (a, b) => 1 - (a & b), ins: 2 },
  nor: { fn: (a, b) => 1 - (a | b), ins: 2 },
};

/**
 * All net values of `circuit` ({ gates: [{ type, in: [net, net], out: net }] })
 * for the given `inputs` ({ net: 0 | 1 }). `prev` holds the nets of the step
 * before, so that a circuit with feedback keeps what it held.
 */
export function simulate(circuit, inputs, prev = {}) {
  const nets = { ...prev, ...inputs };
  for (let round = 0; round < 40; round++) {
    let changed = false;
    for (const g of circuit.gates) {
      const v = GATES[g.type].fn(nets[g.in[0]] ?? 0, nets[g.in[1]] ?? 0);
      if (nets[g.out] !== v) {
        nets[g.out] = v;
        changed = true;
      }
    }
    if (!changed) break;
  }
  return nets;
}

// --- the circuits with their layout --------------------------------------------
// A gate is 56 wide and 40 high, inputs on the left at y + 10 and y + 30 (NOT:
// y + 20), the output on the right at y + 20. Ports are the switches, lamps
// the outputs, dots the branch points of a wire.

/** One gate with two switches (one for NOT) and a lamp. */
export function gateCircuit(type) {
  const one = GATES[type].ins === 1;
  return {
    w: 520,
    h: 130,
    gates: [{ type, x: 240, y: 45, in: one ? ['a'] : ['a', 'b'], out: 'q' }],
    // the two switches further apart than the two inputs, so that they do not touch
    ports: one ? [{ net: 'a', x: 110, y: 65, label: 'a' }] : [{ net: 'a', x: 110, y: 40, label: 'a' }, { net: 'b', x: 110, y: 90, label: 'b' }],
    wires: [
      ...(one
        ? [{ net: 'a', pts: [[128, 65], [240, 65]] }]
        : [{ net: 'a', pts: [[128, 40], [200, 40], [200, 55], [240, 55]] }, { net: 'b', pts: [[128, 90], [200, 90], [200, 75], [240, 75]] }]),
      { net: 'q', pts: [[one ? 288 : 296, 65], [409, 65]] },
    ],
    dots: [],
    lamps: [{ net: 'q', x: 420, y: 65, label: 'out' }],
  };
}

/** XOR for the sum, AND for the carry. */
export function halfAdderCircuit() {
  return {
    w: 520,
    h: 220,
    ports: [{ net: 'a', x: 70, y: 60, label: 'a' }, { net: 'b', x: 70, y: 160, label: 'b' }],
    gates: [
      { type: 'xor', x: 260, y: 40, in: ['a', 'b'], out: 'sum' },
      { type: 'and', x: 260, y: 130, in: ['a', 'b'], out: 'carry' },
    ],
    // a runs into both gates at the top, b at the bottom; the branches cross once and never overlap
    wires: [
      { net: 'a', pts: [[88, 60], [150, 60], [150, 50], [260, 50]] },
      { net: 'a', pts: [[150, 60], [150, 140], [260, 140]] },
      { net: 'b', pts: [[88, 160], [190, 160], [190, 70], [260, 70]] },
      { net: 'b', pts: [[190, 160], [260, 160]] },
      { net: 'sum', pts: [[316, 60], [420, 60]] },
      { net: 'carry', pts: [[316, 150], [420, 150]] },
    ],
    dots: [[150, 60, 'a'], [190, 160, 'b']],
    lamps: [{ net: 'sum', x: 431, y: 60, label: 'sum' }, { net: 'carry', x: 431, y: 150, label: 'carry' }],
  };
}

/** Two half adders and an OR: it also takes the carry c from the right. */
export function fullAdderCircuit() {
  return {
    w: 640,
    h: 290,
    ports: [{ net: 'a', x: 60, y: 50, label: 'a' }, { net: 'b', x: 60, y: 110, label: 'b' }, { net: 'c', x: 60, y: 255, label: 'c' }],
    gates: [
      { type: 'xor', x: 200, y: 40, in: ['a', 'b'], out: 's1' },
      { type: 'xor', x: 380, y: 60, in: ['s1', 'c'], out: 'sum' },
      { type: 'and', x: 200, y: 180, in: ['a', 'b'], out: 'c1' },
      { type: 'and', x: 380, y: 140, in: ['s1', 'c'], out: 'c2' },
      { type: 'or', x: 500, y: 165, in: ['c2', 'c1'], out: 'carry' },
    ],
    wires: [
      { net: 'a', pts: [[78, 50], [200, 50]] },
      { net: 'a', pts: [[120, 50], [120, 190], [200, 190]] },
      { net: 'b', pts: [[78, 110], [150, 110], [150, 70], [200, 70]] },
      { net: 'b', pts: [[150, 110], [150, 210], [200, 210]] },
      { net: 's1', pts: [[256, 60], [330, 60], [330, 70], [380, 70]] },
      { net: 's1', pts: [[330, 70], [330, 150], [380, 150]] },
      { net: 'c', pts: [[78, 255], [300, 255], [300, 170], [380, 170]] },
      { net: 'c', pts: [[300, 170], [300, 90], [380, 90]] },
      { net: 'sum', pts: [[436, 80], [580, 80]] },
      { net: 'c2', pts: [[436, 160], [470, 160], [470, 175], [500, 175]] },
      { net: 'c1', pts: [[256, 200], [470, 200], [470, 195], [500, 195]] },
      { net: 'carry', pts: [[556, 185], [580, 185]] },
    ],
    dots: [[120, 50, 'a'], [150, 110, 'b'], [330, 70, 's1'], [300, 170, 'c']],
    lamps: [{ net: 'sum', x: 591, y: 80, label: 'sum' }, { net: 'carry', x: 591, y: 185, label: 'carry' }],
  };
}

/**
 * Two NOR gates, each feeding the other. `names` labels the two switches
 * (top, bottom) and the two lamps (top, bottom): set and reset with q by
 * default, neutral letters (a, b, x, y) in the gate lab's flip-flop station.
 */
export function crossedNorCircuit(names = { top: 'reset', bottom: 'set', q: 'q', qn: 'qn' }) {
  return {
    w: 560,
    h: 220,
    // reset goes into the gate that gives q, set into the one that gives not q
    ports: [{ net: 'r', x: 80, y: 40, label: names.top }, { net: 's', x: 80, y: 180, label: names.bottom }],
    gates: [
      { type: 'nor', x: 260, y: 30, in: ['r', 'qn'], out: 'q' },
      { type: 'nor', x: 260, y: 150, in: ['q', 's'], out: 'qn' },
    ],
    wires: [
      { net: 'r', pts: [[98, 40], [260, 40]] },
      { net: 's', pts: [[98, 180], [260, 180]] },
      { net: 'q', pts: [[316, 50], [430, 50]] },
      { net: 'q', pts: [[360, 50], [360, 100], [220, 130], [220, 160], [260, 160]] },
      { net: 'qn', pts: [[316, 170], [430, 170]] },
      { net: 'qn', pts: [[360, 170], [360, 120], [220, 90], [220, 60], [260, 60]] },
    ],
    dots: [[360, 50, 'q'], [360, 170, 'qn']],
    lamps: [{ net: 'q', x: 441, y: 50, label: names.q }, { net: 'qn', x: 441, y: 170, label: names.qn }],
  };
}

/** Two AND gates and a NOT in front of the flip-flop: d is the bit, store says when. */
export function dLatchCircuit() {
  return {
    w: 760,
    h: 230,
    left: -40, // room for a long name of the store switch
    ports: [{ net: 'd', x: 80, y: 60, label: 'd' }, { net: 'store', x: 80, y: 170, label: 'store' }],
    gates: [
      { type: 'not', x: 150, y: 30, in: ['d'], out: 'dn' },
      { type: 'and', x: 280, y: 30, in: ['dn', 'store'], out: 'reset' },
      { type: 'and', x: 280, y: 140, in: ['d', 'store'], out: 'set' },
      { type: 'nor', x: 480, y: 30, in: ['reset', 'qn'], out: 'q' },
      { type: 'nor', x: 480, y: 150, in: ['q', 'set'], out: 'qn' },
    ],
    wires: [
      { net: 'd', pts: [[98, 60], [120, 60], [120, 50], [150, 50]] },
      { net: 'd', pts: [[120, 60], [120, 150], [280, 150]] },
      { net: 'dn', pts: [[198, 50], [240, 50], [240, 40], [280, 40]] },
      { net: 'store', pts: [[98, 170], [220, 170], [220, 60], [280, 60]] },
      { net: 'store', pts: [[220, 170], [280, 170]] },
      { net: 'reset', pts: [[336, 50], [420, 50], [420, 40], [480, 40]] },
      { net: 'set', pts: [[336, 160], [420, 160], [420, 180], [480, 180]] },
      { net: 'q', pts: [[536, 50], [650, 50]] },
      { net: 'q', pts: [[590, 50], [590, 100], [450, 130], [450, 160], [480, 160]] },
      { net: 'qn', pts: [[536, 170], [650, 170]] },
      { net: 'qn', pts: [[590, 170], [590, 120], [450, 90], [450, 60], [480, 60]] },
    ],
    dots: [[120, 60, 'd'], [220, 170, 'store'], [590, 50, 'q'], [590, 170, 'qn']],
    texts: [{ x: 378, y: 44, text: 'reset' }, { x: 378, y: 154, text: 'set' }],
    lamps: [{ net: 'q', x: 661, y: 50, label: 'q' }, { net: 'qn', x: 661, y: 170, label: 'qn' }],
  };
}

/**
 * Eight full adders in a row, from bit 0 on the right to bit 7. With
 * `invertB` every bit of b is flipped first, which with a carry of 1 into
 * bit 0 makes a − b; the carry out of bit 7 then says whether a ≥ b.
 */
export function byteAdder(a, b, cin = 0, invertB = false) {
  const cols = [];
  let carry = cin;
  for (let i = 0; i < 8; i++) {
    const ai = (a >> i) & 1;
    const b0 = (b >> i) & 1;
    const bi = invertB ? 1 - b0 : b0;
    const t = ai + bi + carry;
    cols.push({ i, ai, b0, bi, cin: carry, sum: t & 1, cout: t >> 1 });
    carry = t >> 1;
  }
  return { cols, sum: cols.reduce((acc, c) => acc | (c.sum << c.i), 0), cout: carry };
}

/** The XOR chain over a byte from bit 7 to bit 0: the result after every gate. */
export function parityChain(byte) {
  const steps = [];
  let acc = 0;
  for (let i = 7; i >= 0; i--) {
    const bit = (byte >> i) & 1;
    const before = acc;
    acc ^= bit;
    steps.push({ i, bit, before, after: acc });
  }
  return steps;
}
