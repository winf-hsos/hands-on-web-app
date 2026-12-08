// ELIZA without the page: a script parser and the machine that answers with
// it, after Weizenbaum (1966). The mechanism is the one from the paper:
// keywords with a rank, decomposition patterns that cut the sentence into
// numbered parts, reassembly templates that cycle in order, pronoun swapping,
// a memory for sentences with "my" and fallback phrases when no keyword fits.
// Only the notation of the script follows the later reimplementations
// (key:, decomp:, reasmb:), because it is easier to read and to edit than the
// list syntax of the original.
//
// The script is plain text, one directive per line; # starts a comment.
//
//   initial: <sentence>        ELIZA's first sentence
//   final: <sentence>          the answer to a quit word
//   quit: <word>               ends the conversation
//   pre: <word> <words…>       replaced in the input before anything else
//   pre: <words> = <words>     the same for several words
//   post: <word> <words…>      swapped in the parts that go into an answer
//   synon: <name> <words…>     a class, written @name in a pattern
//   key: <word> [rank]         a keyword, rank 0 when left out
//     decomp: <pattern>        * any number of words, @name one word of the
//                              class, any other word itself; every element
//                              is a part, numbered from 1
//     decomp: $ <pattern>      a memory pattern: its answer is stored and
//                              given later, when no keyword fits
//       reasmb: <template>     (n) puts in part n, with pronouns swapped
//       reasmb: goto <key>     carries on with the patterns of another key
//
// The key xnone holds the fallback phrases.

export const FALLBACK = 'xnone';
const MAX_GOTO = 8;

/** The DOCTOR script, shortened from the one Weizenbaum describes. */
export const DOCTOR = `# DOCTOR: ELIZA as a psychotherapist,
# shortened after Weizenbaum (1966).
# Every element of a pattern is a part:
# in "* i remember *" the first * is (1),
# "i" is (2), "remember" is (3), the last * is (4).

initial: How do you do. Please tell me your problem.
final: Goodbye. Thank you for talking to me.
quit: bye
quit: goodbye
quit: quit

pre: dont don't
pre: cant can't
pre: wont won't
pre: recollect remember
pre: dreamt dreamed
pre: dreams dream
pre: maybe perhaps
pre: how what
pre: when what
pre: certainly yes
pre: machine computer
pre: machines computer
pre: computers computer
pre: were was
pre: you're = you are
pre: i'm = i am
pre: same alike

post: am are
post: your my
post: yours mine
post: me you
post: myself yourself
post: yourself myself
post: i you
post: you me
post: my your
post: you are = I am
post: i am = you are

synon: belief feel think believe wish
synon: family mother mom father dad sister brother wife husband children child
synon: desire want need
synon: sad unhappy depressed sick
synon: happy elated glad better
synon: cannot can't
synon: everyone everybody nobody noone
synon: be am is are was

key: xnone
  decomp: *
    reasmb: I'm not sure I understand you fully.
    reasmb: Please go on.
    reasmb: What does that suggest to you?
    reasmb: Do you feel strongly about discussing such things?

key: sorry
  decomp: *
    reasmb: Please don't apologize.
    reasmb: Apologies are not necessary.
    reasmb: I've told you that apologies are not required.

key: remember 5
  decomp: * i remember *
    reasmb: Do you often think of (4)?
    reasmb: Does thinking of (4) bring anything else to mind?
    reasmb: What else do you remember?
    reasmb: Why do you remember (4) just now?
    reasmb: What in the present situation reminds you of (4)?
  decomp: * do you remember *
    reasmb: Did you think I would forget (5)?
    reasmb: Why do you think I should recall (5) now?
    reasmb: What about (5)?
    reasmb: goto what

key: if 3
  decomp: * if *
    reasmb: Do you think it's likely that (3)?
    reasmb: Do you wish that (3)?
    reasmb: What do you think about (3)?
    reasmb: Really, if (3)?

key: dreamed 4
  decomp: * i dreamed *
    reasmb: Really, (4)?
    reasmb: Have you ever fantasized (4) while you were awake?
    reasmb: Have you ever dreamed (4) before?
    reasmb: goto dream

key: dream 3
  decomp: *
    reasmb: What does that dream suggest to you?
    reasmb: Do you dream often?
    reasmb: What persons appear in your dreams?
    reasmb: Don't you believe that dream has something to do with your problem?

key: perhaps
  decomp: *
    reasmb: You don't seem quite certain.
    reasmb: Why the uncertain tone?
    reasmb: Can't you be more positive?
    reasmb: You aren't sure?

key: name 15
  decomp: *
    reasmb: I am not interested in names.
    reasmb: I've told you before, I don't care about names. Please continue.

key: deutsch
  decomp: *
    reasmb: I am sorry, I speak only English.

key: hello
  decomp: *
    reasmb: How do you do. Please state your problem.

key: computer 50
  decomp: *
    reasmb: Do computers worry you?
    reasmb: Why do you mention computers?
    reasmb: What do you think machines have to do with your problem?
    reasmb: Don't you think computers can help people?
    reasmb: What about machines worries you?

key: am
  decomp: * am i *
    reasmb: Do you believe you are (4)?
    reasmb: Would you want to be (4)?
    reasmb: What would it mean if you were (4)?
    reasmb: goto what

key: are
  decomp: * are you *
    reasmb: Why are you interested in whether I am (4) or not?
    reasmb: Would you prefer if I weren't (4)?
    reasmb: Perhaps I am (4) in your fantasies.
    reasmb: goto what
  decomp: * are *
    reasmb: Did you think they might not be (3)?
    reasmb: Would you like it if they were not (3)?
    reasmb: Possibly they are (3).

key: your
  decomp: * your *
    reasmb: Why are you concerned over my (3)?
    reasmb: What about your own (3)?
    reasmb: Are you worried about someone else's (3)?
    reasmb: Really, my (3)?

key: was 2
  decomp: * was i *
    reasmb: What if you were (4)?
    reasmb: Do you think you were (4)?
    reasmb: What would it mean if you were (4)?
    reasmb: goto what
  decomp: * i was *
    reasmb: Were you really?
    reasmb: Why do you tell me you were (4) now?
    reasmb: Perhaps I already know you were (4).
  decomp: * was you *
    reasmb: Would you like to believe I was (4)?
    reasmb: What suggests that I was (4)?
    reasmb: Perhaps I was (4).

key: i
  decomp: * i @desire *
    reasmb: What would it mean to you if you got (4)?
    reasmb: Why do you want (4)?
    reasmb: Suppose you got (4) soon.
    reasmb: What if you never got (4)?
  decomp: * i am * @sad *
    reasmb: I am sorry to hear that you are (5).
    reasmb: Do you think coming here will help you not to be (5)?
    reasmb: I'm sure it's not pleasant to be (5).
    reasmb: Can you explain what made you (5)?
  decomp: * i am * @happy *
    reasmb: How have I helped you to be (5)?
    reasmb: What makes you (5) just now?
    reasmb: Can you explain why you are suddenly (5)?
  decomp: * i @belief * you *
    reasmb: goto you
  decomp: * i @belief *
    reasmb: Do you really think so?
    reasmb: But you are not sure (4).
    reasmb: Do you really doubt (4)?
  decomp: * i am *
    reasmb: Is it because you are (4) that you came to me?
    reasmb: How long have you been (4)?
    reasmb: Do you believe it is normal to be (4)?
    reasmb: Do you enjoy being (4)?
  decomp: * i @cannot *
    reasmb: How do you know that you can't (4)?
    reasmb: Have you tried?
    reasmb: Perhaps you could (4) now.
    reasmb: Do you really want to be able to (4)?
  decomp: * i don't *
    reasmb: Don't you really (4)?
    reasmb: Why don't you (4)?
    reasmb: Do you wish to be able to (4)?
    reasmb: Does that trouble you?
  decomp: * i * you *
    reasmb: Perhaps in your fantasies we (3) each other.
    reasmb: Do you wish to (3) me?
    reasmb: You seem to need to (3) me.
    reasmb: Do you (3) anyone else?
  decomp: *
    reasmb: You say (1)?
    reasmb: Can you elaborate on that?
    reasmb: Do you say (1) for some special reason?
    reasmb: That's quite interesting.

key: you
  decomp: * you remind me of *
    reasmb: goto alike
  decomp: * you are *
    reasmb: What makes you think I am (4)?
    reasmb: Does it please you to believe I am (4)?
    reasmb: Do you sometimes wish you were (4)?
    reasmb: Perhaps you would like to be (4).
  decomp: * you * me *
    reasmb: Why do you think I (3) you?
    reasmb: You like to think I (3) you, don't you?
    reasmb: What makes you think I (3) you?
    reasmb: Really, I (3) you?
  decomp: * you *
    reasmb: We were discussing you, not me.
    reasmb: Oh, I (3)?
    reasmb: You're not really talking about me, are you?
    reasmb: What are your feelings now?

key: yes
  decomp: *
    reasmb: You seem to be quite positive.
    reasmb: You are sure.
    reasmb: I see.
    reasmb: I understand.

key: no
  decomp: *
    reasmb: Are you saying no just to be negative?
    reasmb: You are being a bit negative.
    reasmb: Why not?
    reasmb: Why 'no'?

key: my 2
  decomp: $ * my *
    reasmb: Let's discuss further why your (3).
    reasmb: Earlier you said your (3).
    reasmb: But your (3).
    reasmb: Does that have anything to do with the fact that your (3)?
  decomp: * my * @family *
    reasmb: Tell me more about your family.
    reasmb: Who else in your family (5)?
    reasmb: Your (4)?
    reasmb: What else comes to mind when you think of your (4)?
  decomp: * my *
    reasmb: Your (3)?
    reasmb: Why do you say your (3)?
    reasmb: Does that suggest anything else which belongs to you?
    reasmb: Is it important to you that your (3)?

key: can
  decomp: * can you *
    reasmb: You believe I can (4), don't you?
    reasmb: goto what
    reasmb: You want me to be able to (4).
  decomp: * can i *
    reasmb: Whether or not you can (4) depends on you more than on me.
    reasmb: Do you want to be able to (4)?
    reasmb: Perhaps you don't want to (4).
    reasmb: goto what

key: what
  decomp: *
    reasmb: Why do you ask?
    reasmb: Does that question interest you?
    reasmb: What is it you really want to know?
    reasmb: Are such questions much on your mind?
    reasmb: What answer would please you most?
    reasmb: What do you think?
    reasmb: What comes to mind when you ask that?

key: because
  decomp: *
    reasmb: Is that the real reason?
    reasmb: Don't any other reasons come to mind?
    reasmb: Does that reason seem to explain anything else?
    reasmb: What other reasons might there be?

key: why
  decomp: * why don't you *
    reasmb: Do you believe I don't (5)?
    reasmb: Perhaps I will (5) in good time.
    reasmb: Should you (5) yourself?
    reasmb: goto what
  decomp: * why can't i *
    reasmb: Do you think you should be able to (5)?
    reasmb: Do you want to be able to (5)?
    reasmb: Have you any idea why you can't (5)?
    reasmb: goto what
  decomp: *
    reasmb: goto what

key: everyone 2
  decomp: * @everyone *
    reasmb: Really, (2)?
    reasmb: Surely not (2).
    reasmb: Can you think of anyone in particular?
    reasmb: Who, for example?
    reasmb: You have a particular person in mind, don't you?

key: everybody 2
  decomp: *
    reasmb: goto everyone

key: nobody 2
  decomp: *
    reasmb: goto everyone

key: always 1
  decomp: *
    reasmb: Can you think of a specific example?
    reasmb: When?
    reasmb: What incident are you thinking of?
    reasmb: Really, always?

key: alike 10
  decomp: *
    reasmb: In what way?
    reasmb: What resemblance do you see?
    reasmb: What does that similarity suggest to you?
    reasmb: What other connections do you see?
    reasmb: Could there really be some connection?

key: like 10
  decomp: * @be * like *
    reasmb: goto alike
`;

/** The words of a text, lower case, and the delimiters , . ; ! ? between them. */
export function tokenize(text) {
  return text.toLowerCase().replace(/[’`´]/g, "'").match(/[\p{L}\p{N}']+|[.,;!?]/gu) ?? [];
}

// Weizenbaum's delimiters: punctuation, and the word "but" of the DOCTOR script.
const isDelimiter = (token) => /^[.,;!?]$/.test(token) || token === 'but';

/** Replaces words by the table `subs` (key: words joined by a space), longest first. */
function substitute(words, subs) {
  if (!subs.size) return words.slice();
  const longest = Math.max(...[...subs.keys()].map((k) => k.split(' ').length));
  const out = [];
  for (let i = 0; i < words.length; ) {
    let done = false;
    for (let n = Math.min(longest, words.length - i); n >= 1 && !done; n--) {
      const hit = subs.get(words.slice(i, i + n).join(' '));
      if (hit) {
        out.push(...hit);
        i += n;
        done = true;
      }
    }
    if (!done) out.push(words[i++]);
  }
  return out;
}

/** A substitution line: "from to…" or "from words = to words". */
function substitution(rest) {
  const [from, to] = rest.includes('=') ? rest.split('=').map((s) => s.trim()) : [rest.split(/\s+/)[0], rest.split(/\s+/).slice(1).join(' ')];
  if (!from || !to) return null;
  return [from.toLowerCase().split(/\s+/).join(' '), to.split(/\s+/)];
}

/**
 * Reads a script. Returns { script, errors, warnings }; errors are
 * { line, message } with line counted from 1, and a script with errors
 * should not be used. `messages` maps the keys below to texts with {…}
 * placeholders, so that the page can say them in its language.
 */
export function parseScript(text, messages = {}) {
  const say = (key, values = {}) => (messages[key] ?? DEFAULT_MESSAGES[key]).replace(/\{(\w+)\}/g, (_, k) => values[k]);
  const script = { initial: [], final: [], quit: new Set(), pre: new Map(), post: new Map(), synon: new Map(), keys: new Map() };
  const errors = [];
  const warnings = [];
  let key = null;
  let decomp = null;
  text.split(/\r?\n/).forEach((raw, index) => {
    const line = index + 1;
    const trimmed = raw.replace(/#.*$/, '').trim();
    if (!trimmed) return;
    const m = trimmed.match(/^([a-z]+)\s*:\s*(.*)$/i);
    if (!m) return errors.push({ line, message: say('noDirective') });
    const kind = m[1].toLowerCase();
    const rest = m[2].trim();
    if (!rest && kind !== 'decomp') return errors.push({ line, message: say('empty', { kind }) });
    switch (kind) {
      case 'initial':
      case 'final':
        script[kind].push(rest);
        break;
      case 'quit':
        script.quit.add(rest.toLowerCase());
        break;
      case 'pre':
      case 'post': {
        const pair = substitution(rest);
        if (!pair) errors.push({ line, message: say('substitution', { kind }) });
        else script[kind].set(pair[0], kind === 'pre' ? pair[1].map((w) => w.toLowerCase()) : pair[1]);
        break;
      }
      case 'synon': {
        const words = rest.toLowerCase().split(/\s+/);
        script.synon.set(words[0], new Set(words));
        break;
      }
      case 'key': {
        const [word, rank, ...more] = rest.toLowerCase().split(/\s+/);
        // after a broken key line, its decomp: lines belong to no key
        key = null;
        decomp = null;
        if (more.length || (rank !== undefined && !/^-?\d+$/.test(rank))) return errors.push({ line, message: say('keyForm') });
        if (script.keys.has(word)) return errors.push({ line, message: say('duplicateKey', { word, other: script.keys.get(word).line }) });
        key = { word, rank: rank === undefined ? 0 : Number(rank), line, decomps: [] };
        decomp = null;
        script.keys.set(word, key);
        break;
      }
      case 'decomp': {
        if (!key) return errors.push({ line, message: say('decompWithoutKey') });
        const memory = rest.startsWith('$');
        const source = memory ? rest.slice(1).trim() : rest;
        const pattern = patternOf(source);
        if (!pattern.length) return errors.push({ line, message: say('emptyPattern') });
        decomp = { line, memory, source, pattern, reasmb: [], key: key.word };
        key.decomps.push(decomp);
        break;
      }
      case 'reasmb': {
        if (!decomp) return errors.push({ line, message: say('reasmbWithoutDecomp') });
        const go = rest.match(/^goto\s+(\S+)$/i);
        decomp.reasmb.push({ line, text: rest, goto: go ? go[1].toLowerCase() : null });
        break;
      }
      default:
        errors.push({ line, message: say('unknown', { kind }) });
    }
  });
  for (const k of script.keys.values()) {
    if (!k.decomps.length) errors.push({ line: k.line, message: say('keyWithoutDecomp', { word: k.word }) });
    for (const d of k.decomps) {
      if (!d.reasmb.length) errors.push({ line: d.line, message: say('decompWithoutReasmb') });
      for (const el of d.pattern) {
        if (el.type === 'class' && !script.synon.has(el.name)) errors.push({ line: d.line, message: say('unknownClass', { name: el.name }) });
      }
      const parts = d.pattern.length;
      for (const r of d.reasmb) {
        if (r.goto && !script.keys.has(r.goto)) errors.push({ line: r.line, message: say('unknownGoto', { word: r.goto }) });
        if (d.memory && r.goto) errors.push({ line: r.line, message: say('memoryGoto') });
        for (const [, n] of r.text.matchAll(/\((\d+)\)/g)) {
          if (Number(n) < 1 || Number(n) > parts) errors.push({ line: r.line, message: say('noPart', { n, parts }) });
        }
      }
    }
  }
  if (!script.keys.has(FALLBACK)) warnings.push({ line: 0, message: say('noFallback') });
  errors.sort((a, b) => a.line - b.line);
  return { script, errors, warnings };
}

const DEFAULT_MESSAGES = {
  noDirective: 'every line starts with a word and a colon, such as key: or reasmb:',
  empty: '{kind}: has nothing after the colon',
  substitution: '{kind}: needs a word and what it becomes',
  keyForm: 'key: takes a word and, if you like, a rank as a number',
  duplicateKey: 'the key {word} already stands in line {other}',
  decompWithoutKey: 'decomp: before any key:',
  emptyPattern: 'the pattern is empty',
  reasmbWithoutDecomp: 'reasmb: before any decomp:',
  unknown: 'unknown directive {kind}:',
  keyWithoutDecomp: 'the key {word} has no decomp:',
  decompWithoutReasmb: 'this decomp: has no reasmb:',
  unknownClass: 'no synon: line defines @{name}',
  unknownGoto: 'goto {word}, but there is no key {word}',
  memoryGoto: 'a memory pattern ($) cannot go to another key',
  noPart: 'the pattern has {parts} parts, so ({n}) does not exist',
  noFallback: 'without a key xnone, ELIZA has nothing to say when no keyword fits',
};

/** A pattern as a list of elements: any (*), class (@name) or word. */
function patternOf(source) {
  return source
    .toLowerCase()
    .replace(/[’`´]/g, "'")
    .replace(/\*/g, ' * ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((el) => (el === '*' ? { type: 'any' } : el.startsWith('@') ? { type: 'class', name: el.slice(1) } : { type: 'word', word: el }));
}

/** The parts of `words` cut by `pattern`, each a list of words, or null. */
export function decompose(words, pattern, synon = new Map()) {
  const parts = [];
  const walk = (wi, pi) => {
    if (pi === pattern.length) return wi === words.length;
    const el = pattern[pi];
    if (el.type === 'any') {
      for (let end = wi; end <= words.length; end++) {
        parts[pi] = words.slice(wi, end);
        if (walk(end, pi + 1)) return true;
      }
      return false;
    }
    if (wi >= words.length) return false;
    const fits = el.type === 'word' ? words[wi] === el.word : synon.get(el.name)?.has(words[wi]);
    if (!fits) return false;
    parts[pi] = [words[wi]];
    return walk(wi + 1, pi + 1);
  };
  return walk(0, 0) ? parts.slice(0, pattern.length) : null;
}

const tidy = (text) => {
  const out = text.replace(/\s+/g, ' ').replace(/\s+([.,;!?])/g, '$1').trim();
  return out.charAt(0).toUpperCase() + out.slice(1);
};

/**
 * The machine for one conversation. `respond(text)` returns { text, trace }:
 *   trace.source   'rule', 'memory', 'fallback', 'quit' or 'silent'
 *   trace.found    the keywords of the sentence, [{ word, rank }], highest first
 *   trace.steps    for a rule, the keys and patterns tried until the answer,
 *                  each { key, rank, decomp, reasmb } with the line numbers
 *   trace.parts    the parts of the last pattern, [{ n, words, swapped }]
 *   trace.stored   a sentence put into memory on this turn, or null
 *   trace.memory   for 'memory', the step that stored the answer
 */
export function createEliza(script) {
  const turns = new Map(); // decomp → how many answers it gave, to cycle
  const memory = [];
  let turn = 0;

  const next = (decomp) => {
    const n = turns.get(decomp) ?? 0;
    turns.set(decomp, n + 1);
    return decomp.reasmb[n % decomp.reasmb.length];
  };

  const assemble = (reasmb, parts) => {
    const used = [];
    const text = reasmb.text.replace(/\((\d+)\)/g, (_, n) => {
      const words = parts[Number(n) - 1] ?? [];
      const swapped = substitute(words, script.post);
      if (!used.some((u) => u.n === Number(n))) used.push({ n: Number(n), words: words.join(' '), swapped: swapped.join(' ') });
      return swapped.join(' ');
    });
    return { text: tidy(text), used };
  };

  /** Tries a key on `words`; returns an answer or null, collecting steps. */
  function tryKey(word, words, steps, depth) {
    const key = script.keys.get(word);
    if (!key || depth > MAX_GOTO) return null;
    let stored = null;
    for (const decomp of key.decomps) {
      const parts = decompose(words, decomp.pattern, script.synon);
      if (!parts) continue;
      if (decomp.memory) {
        const reasmb = next(decomp);
        const { text, used } = assemble(reasmb, parts);
        stored = { text, step: { key: word, rank: key.rank, decomp, reasmb }, parts: used, turn };
        memory.push(stored);
        continue;
      }
      const reasmb = next(decomp);
      const step = { key: word, rank: key.rank, decomp, reasmb };
      steps.push(step);
      if (reasmb.goto) {
        const result = tryKey(reasmb.goto, words, steps, depth + 1);
        if (result) return { ...result, stored: result.stored ?? stored };
        return stored ? { none: true, stored } : null;
      }
      const { text, used } = assemble(reasmb, parts);
      return { text, parts: used, stored };
    }
    return stored ? { none: true, stored } : null;
  }

  function respond(input) {
    turn += 1;
    const tokens = substitute(tokenize(input), script.pre);
    const words = tokens.filter((t) => !isDelimiter(t));
    if (!words.length) return { text: '', trace: { source: 'silent', found: [], steps: [], parts: [], stored: null } };
    if (words.some((w) => script.quit.has(w))) {
      return { text: script.final[0] ?? '', trace: { source: 'quit', found: [], steps: [], parts: [], stored: null, quitWord: words.find((w) => script.quit.has(w)) } };
    }
    // Weizenbaum: at a delimiter, the text after it is dropped when a keyword
    // was found before it, and the text before it otherwise.
    let clause = [];
    let found = [];
    for (const token of tokens) {
      if (isDelimiter(token)) {
        if (found.length) break;
        clause = [];
        continue;
      }
      clause.push(token);
      if (token !== FALLBACK && script.keys.has(token) && !found.some((f) => f.word === token)) found.push({ word: token, rank: script.keys.get(token).rank });
    }
    found = found.map((f, i) => ({ ...f, i })).sort((a, b) => b.rank - a.rank || a.i - b.i).map(({ word, rank }) => ({ word, rank }));

    let stored = null;
    for (const { word } of found) {
      const steps = [];
      const result = tryKey(word, clause, steps, 0);
      if (!result) continue;
      stored = stored ?? result.stored;
      if (result.none) continue;
      return { text: result.text, trace: { source: 'rule', found, steps, parts: result.parts, stored } };
    }
    const earlier = memory.findIndex((m) => m.turn < turn);
    if (earlier >= 0) {
      const [m] = memory.splice(earlier, 1);
      return { text: m.text, trace: { source: 'memory', found, steps: [], parts: m.parts, stored, memory: m } };
    }
    const none = script.keys.get(FALLBACK);
    if (!none) return { text: '', trace: { source: 'fallback', found, steps: [], parts: [], stored } };
    const decomp = none.decomps[0];
    const reasmb = next(decomp);
    const parts = decompose(clause, decomp.pattern, script.synon) ?? [];
    const { text, used } = assemble(reasmb, parts);
    return { text, trace: { source: 'fallback', found, steps: [{ key: FALLBACK, rank: none.rank, decomp, reasmb }], parts: used, stored } };
  }

  return { initial: script.initial[0] ?? '', respond, memorySize: () => memory.length };
}
