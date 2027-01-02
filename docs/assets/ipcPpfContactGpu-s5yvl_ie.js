import{g as e}from"./compressibleMultiphaseFvmGpu-tYoQsKle.js";var t=Object.freeze({NONE:0,OVERFLOW:1,UNDERFLOW:2,INVALID_FLOAT:4,INEXACT_INPUT:8,PROJECTION_OVERFLOW:16,PROJECTION_UNDERFLOW:32,DIVISION_BY_ZERO:4096,INVALID_RATIO:8192}),n=new WeakSet;function r(e){if(!n.has(e))throw TypeError(`Original immutable exact-mass format required`);return e}function i(e){return r(e),`
const EM_WORDS: u32 = ${e.wordCount}u;
const EM_QUANTUM: i32 = ${e.quantumExponent}i;
struct ExactMass { words: array<u32, ${e.wordCount}> }
struct ExactMassResult { value: ExactMass, error: u32 }
struct ExactMassProjection { bits: u32, error: u32 }
struct ExactMassTransfer { donor: ExactMass, receiver: ExactMass, error: u32 }
struct ExactMassRatio { value: ExactMass, remainder: ExactMass, error: u32 }

fn em_zero(a: ExactMass) -> bool {
  var bits = 0u;
  for (var i = 0u; i < EM_WORDS; i++) { bits |= a.words[i]; }
  return bits == 0u;
}
fn em_compare(a: ExactMass, b: ExactMass) -> i32 {
  for (var i = i32(EM_WORDS) - 1; i >= 0; i--) {
    if (a.words[u32(i)] < b.words[u32(i)]) { return -1; }
    if (a.words[u32(i)] > b.words[u32(i)]) { return 1; }
  }
  return 0;
}
fn em_add(a: ExactMass, b: ExactMass) -> ExactMassResult {
  var result: ExactMass; var carry = 0u;
  for (var i = 0u; i < EM_WORDS; i++) {
    let first = a.words[i] + b.words[i];
    let second = first + carry;
    carry = select(0u, 1u, first < a.words[i] || second < first);
    result.words[i] = second;
  }
  if (carry != 0u) { return ExactMassResult(a, ${t.OVERFLOW}u); }
  return ExactMassResult(result, 0u);
}
fn em_subtract(a: ExactMass, b: ExactMass) -> ExactMassResult {
  var result: ExactMass; var borrow = 0u;
  for (var i = 0u; i < EM_WORDS; i++) {
    let first = a.words[i] - b.words[i];
    let second = first - borrow;
    borrow = select(0u, 1u, a.words[i] < b.words[i] || first < borrow);
    result.words[i] = second;
  }
  if (borrow != 0u) { return ExactMassResult(a, ${t.UNDERFLOW}u); }
  return ExactMassResult(result, 0u);
}
fn em_transfer(donor: ExactMass, receiver: ExactMass, packet: ExactMass) -> ExactMassTransfer {
  let debit = em_subtract(donor, packet);
  let credit = em_add(receiver, packet);
  let error = debit.error | credit.error;
  if (error != 0u) { return ExactMassTransfer(donor, receiver, error); }
  return ExactMassTransfer(debit.value, credit.value, 0u);
}
fn em_bit(a: ExactMass, bit: i32) -> u32 {
  if (bit < 0 || bit >= i32(EM_WORDS * 32u)) { return 0u; }
  return (a.words[u32(bit) / 32u] >> (u32(bit) % 32u)) & 1u;
}
fn em_any_below(a: ExactMass, end: i32) -> bool {
  let bound = u32(clamp(end, 0, i32(EM_WORDS * 32u)));
  for (var i = 0u; i < EM_WORDS; i++) {
    let start = i * 32u;
    if (start >= bound) { break; }
    let count = min(32u, bound - start);
    var mask = 0xffffffffu;
    if (count < 32u) { mask = (1u << count) - 1u; }
    if ((a.words[i] & mask) != 0u) { return true; }
  }
  return false;
}
fn em_top(a: ExactMass) -> i32 {
  for (var i = i32(EM_WORDS) - 1; i >= 0; i--) {
    let word = a.words[u32(i)];
    if (word != 0u) { return i * 32 + 31 - i32(countLeadingZeros(word)); }
  }
  return -1;
}
// floor(a * numerator / denominator), including the exact division remainder.
// A bounded ratio needs no double-width product. At each source bit, reduce
// 2*r and then r+numerator before either addition can overflow. The quotient
// stays <= the processed prefix of a, even when a occupies every limb.
// This is integer packet selection, not floating-point mass reconstruction.
fn em_multiply_ratio(a: ExactMass, numerator: ExactMass, denominator: ExactMass) -> ExactMassRatio {
  if (em_zero(denominator)) {
    return ExactMassRatio(a, ExactMass(), ${t.DIVISION_BY_ZERO}u);
  }
  let ratio_order = em_compare(numerator, denominator);
  if (ratio_order > 0) {
    return ExactMassRatio(a, ExactMass(), ${t.INVALID_RATIO}u);
  }
  // Keep invalid denominator/ratio checks above these exact endpoints. Pure
  // phase transfers spend the entire integer packet, including its low bit;
  // zero-weight terms spend none. Neither case needs bitwise long division.
  if (em_zero(numerator)) {
    return ExactMassRatio(ExactMass(), ExactMass(), 0u);
  }
  if (ratio_order == 0) {
    return ExactMassRatio(a, ExactMass(), 0u);
  }
  var quotient: ExactMass;
  var remainder: ExactMass;
  let denominator_minus_numerator = em_subtract(denominator, numerator).value;
  for (var bit = em_top(a); bit >= 0; bit--) {
    var increment = 0u;
    let complement = em_subtract(denominator, remainder).value;
    if (em_compare(remainder, complement) >= 0) {
      remainder = em_subtract(remainder, complement).value;
      increment = 1u;
    } else {
      remainder = em_add(remainder, remainder).value;
    }
    if (em_bit(a, bit) != 0u) {
      if (em_compare(remainder, denominator_minus_numerator) >= 0) {
        remainder = em_subtract(remainder, denominator_minus_numerator).value;
        increment++;
      } else {
        remainder = em_add(remainder, numerator).value;
      }
    }
    // q' = 2*q + increment, where increment can be two. Propagate that
    // extra unit explicitly; bitwise OR would lose it at a low-word carry.
    var shift_carry = 0u;
    for (var word = 0u; word < EM_WORDS; word++) {
      let next_carry = quotient.words[word] >> 31u;
      quotient.words[word] = (quotient.words[word] << 1u) | shift_carry;
      shift_carry = next_carry;
    }
    var add_carry = increment;
    for (var word = 0u; word < EM_WORDS; word++) {
      let before = quotient.words[word];
      quotient.words[word] += add_carry;
      add_carry = select(0u, 1u, quotient.words[word] < before);
    }
    if (shift_carry != 0u || add_carry != 0u) {
      return ExactMassRatio(a, ExactMass(), ${t.OVERFLOW}u);
    }
  }
  return ExactMassRatio(quotient, remainder, 0u);
}

// An ordered product term owns [lower, upper) in an exact cumulative weight
// partition. Adjacent terms telescope; [0, denominator) allocates all of a,
// including its last low bit. A zero share is an exact result, not permission
// to erase a positive physical owner. Material/phase gates remain separate.
fn em_partition_share(a: ExactMass, lower: ExactMass, upper: ExactMass,
  denominator: ExactMass) -> ExactMassResult {
  if (em_compare(lower, upper) > 0) {
    return ExactMassResult(a, ${t.INVALID_RATIO}u);
  }
  let start = em_multiply_ratio(a, lower, denominator);
  let end = em_multiply_ratio(a, upper, denominator);
  let error = start.error | end.error;
  if (error != 0u) { return ExactMassResult(a, error); }
  return em_subtract(end.value, start.value);
}
// Caller establishes that the rounded result has at most 25 significant bits.
fn em_rounded_shift(a: ExactMass, shift: i32) -> u32 {
  var high = 0u;
  for (var i = 0i; i < 25; i++) { high |= em_bit(a, i + shift) << u32(i); }
  if (shift > 0 && em_bit(a, shift - 1) != 0u
      && (em_any_below(a, shift - 1) || (high & 1u) != 0u)) { high++; }
  return high;
}
fn em_project_f32_bits(a: ExactMass) -> ExactMassProjection {
  let top = em_top(a);
  if (top < 0) { return ExactMassProjection(0u, 0u); }
  var order = top + EM_QUANTUM;
  if (order < -126) {
    let rounded = em_rounded_shift(a, -149 - EM_QUANTUM);
    return ExactMassProjection(rounded, select(0u, ${t.PROJECTION_UNDERFLOW}u, rounded == 0u));
  }
  var significand = em_rounded_shift(a, top - 23);
  if (significand == 0x01000000u) { significand >>= 1u; order++; }
  if (order > 127) { return ExactMassProjection(0u, ${t.PROJECTION_OVERFLOW}u); }
  return ExactMassProjection((u32(order + 127) << 23u) | (significand - 0x00800000u), 0u);
}
fn em_from_f32_bits(bits: u32) -> ExactMassResult {
  var result: ExactMass;
  if ((bits & 0x80000000u) != 0u || bits >= 0x7f800000u) {
    return ExactMassResult(result, ${t.INVALID_FLOAT}u);
  }
  let encoded = (bits >> 23u) & 255u;
  var coefficient = bits & 0x007fffffu;
  var exponent = -149i;
  if (encoded != 0u) { coefficient |= 0x00800000u; exponent = i32(encoded) - 150; }
  let shift = exponent - EM_QUANTUM;
  for (var i = 0i; i < 24; i++) {
    if ((coefficient & (1u << u32(i))) == 0u) { continue; }
    let bit = i + shift;
    if (bit < 0) { return ExactMassResult(ExactMass(), ${t.INEXACT_INPUT}u); }
    if (bit >= i32(EM_WORDS * 32u)) { return ExactMassResult(ExactMass(), ${t.OVERFLOW}u); }
    result.words[u32(bit) / 32u] |= 1u << (u32(bit) % 32u);
  }
  return ExactMassResult(result, 0u);
}
`}var a=Object.freeze({IDLE:0,COMMITTED:1,ERR_EPOCH_MISMATCH:2});Object.freeze({id:`exact-ledger-tree-288bit@2`,schema:`ulg2.exact-ledger-tree-288bit.v2`,targetModule:`ulg-core/operators/exactLedgerTreeGpu.js`,commitStatus:a,capabilities:Object.freeze([`9-limb-288bit-signed-2e-149-quantum`,`64-wide-workgroup-sram-tree-reduction`,`zero-u32-wrap-gt-100k-writers`,`non-destructive-peek-and-epoch-commit-clear`])});function o(e){return r(e),`
fn el_negative(a: ExactMass) -> bool { return (a.words[EM_WORDS - 1u] & 0x80000000u) != 0u; }
fn el_negate(a: ExactMass) -> ExactMass {
  var result: ExactMass; var carry = 1u;
  for (var i = 0u; i < EM_WORDS; i++) {
    let inverted = ~a.words[i]; let sum = inverted + carry;
    carry = select(0u, 1u, sum < inverted);
    result.words[i] = sum;
  }
  return result;
}
// Magnitude of a signed value. The minimum value has no magnitude in range and
// returns OVERFLOW.
fn el_magnitude(a: ExactMass) -> ExactMassResult {
  if (!el_negative(a)) { return ExactMassResult(a, 0u); }
  let magnitude = el_negate(a);
  if (el_negative(magnitude)) { return ExactMassResult(a, ${t.OVERFLOW}u); }
  return ExactMassResult(magnitude, 0u);
}
fn el_add(a: ExactMass, b: ExactMass) -> ExactMassResult {
  var result: ExactMass; var carry = 0u;
  for (var i = 0u; i < EM_WORDS; i++) {
    let first = a.words[i] + b.words[i];
    let second = first + carry;
    carry = select(0u, 1u, first < a.words[i] || second < first);
    result.words[i] = second;
  }
  if (el_negative(a) == el_negative(b) && el_negative(result) != el_negative(a)) {
    return ExactMassResult(a, ${t.OVERFLOW}u);
  }
  return ExactMassResult(result, 0u);
}
fn el_subtract(a: ExactMass, b: ExactMass) -> ExactMassResult {
  var result: ExactMass; var borrow = 0u;
  for (var i = 0u; i < EM_WORDS; i++) {
    let first = a.words[i] - b.words[i];
    let second = first - borrow;
    borrow = select(0u, 1u, a.words[i] < b.words[i] || first < borrow);
    result.words[i] = second;
  }
  if (el_negative(a) != el_negative(b) && el_negative(result) != el_negative(a)) {
    return ExactMassResult(a, ${t.OVERFLOW}u);
  }
  return ExactMassResult(result, 0u);
}
fn el_compare(a: ExactMass, b: ExactMass) -> i32 {
  let top_a = bitcast<i32>(a.words[EM_WORDS - 1u]);
  let top_b = bitcast<i32>(b.words[EM_WORDS - 1u]);
  if (top_a < top_b) { return -1; }
  if (top_a > top_b) { return 1; }
  for (var i = i32(EM_WORDS) - 2; i >= 0; i--) {
    if (a.words[u32(i)] < b.words[u32(i)]) { return -1; }
    if (a.words[u32(i)] > b.words[u32(i)]) { return 1; }
  }
  return 0;
}
// A finite f32 packet as exact signed quanta. The 24-bit coefficient lands in
// at most two adjacent words, so this is one W-word select loop. A packet that
// needs the sign bit, or is finer than the run quantum, is rejected rather
// than rounded.
fn el_from_f32_bits(bits: u32) -> ExactMassResult {
  let encoded = (bits >> 23u) & 255u;
  if (encoded == 255u) { return ExactMassResult(ExactMass(), ${t.INVALID_FLOAT}u); }
  var coefficient = bits & 0x007fffffu; var exponent = -149i;
  if (encoded != 0u) { coefficient |= 0x00800000u; exponent = i32(encoded) - 150; }
  var shift = exponent - EM_QUANTUM;
  if (shift < 0) {
    let dropped = u32(-shift);
    let mask = select((1u << dropped) - 1u, 0xffffffffu, dropped >= 24u);
    if ((coefficient & mask) != 0u) { return ExactMassResult(ExactMass(), ${t.INEXACT_INPUT}u); }
    coefficient = select(coefficient >> dropped, 0u, dropped >= 24u);
    shift = 0;
  }
  if (coefficient == 0u) { return ExactMassResult(ExactMass(), 0u); }
  let word = u32(shift) / 32u; let offset = u32(shift) % 32u;
  let low = coefficient << offset;
  let high = select(0u, coefficient >> (32u - offset), offset != 0u);
  let top = select(word, word + 1u, high != 0u);
  if (top >= EM_WORDS || (top == EM_WORDS - 1u && (select(low, high, high != 0u) & 0x80000000u) != 0u)) {
    return ExactMassResult(ExactMass(), ${t.OVERFLOW}u);
  }
  var result: ExactMass;
  for (var i = 0u; i < EM_WORDS; i++) {
    result.words[i] = select(0u, low, i == word) | select(0u, high, i == word + 1u);
  }
  if ((bits & 0x80000000u) != 0u) { result = el_negate(result); }
  return ExactMassResult(result, 0u);
}
// Nearest-even f32 bits of a signed value: the view the f32 solver reads.
fn el_project_f32_bits(a: ExactMass) -> ExactMassProjection {
  let magnitude = el_magnitude(a);
  if (magnitude.error != 0u) { return ExactMassProjection(0u, ${t.PROJECTION_OVERFLOW}u); }
  let projection = em_project_f32_bits(magnitude.value);
  if (!el_negative(a) || projection.error != 0u || projection.bits == 0u) { return projection; }
  return ExactMassProjection(projection.bits | 0x80000000u, 0u);
}
`}function s(e,{prefix:n,counters:i,stride:a=4*e.wordCount,offset:o=0}){if(r(e),!/^[a-z][a-z0-9_]*$/.test(n)||!/^[a-z][a-z0-9_]*$/.test(i))throw TypeError(`Scatter prefix and counter names must be WGSL identifiers`);if(!Number.isInteger(a)||a<0||!Number.isInteger(o)||o<0)throw RangeError(`Scatter stride and offset must be nonnegative integers`);let s=2*e.wordCount;return`
fn ${n}_base(row: u32, negative: bool) -> u32 {
  return row * ${a}u + ${o}u + select(0u, ${s}u, negative);
}
fn ${n}_add_chunk(base: u32, chunk: u32, digit: u32) -> u32 {
  if (digit == 0u) { return 0u; }
  if (chunk >= ${s}u) { return ${t.OVERFLOW}u; }
  atomicAdd(&${i}[base + chunk], digit);
  return 0u;
}
// Scatter one finite f32 packet as exact quanta: at most three atomic adds.
fn ${n}_scatter_f32(row: u32, bits: u32) -> u32 {
  let encoded = (bits >> 23u) & 255u;
  if (encoded == 255u) { return ${t.INVALID_FLOAT}u; }
  var coefficient = bits & 0x007fffffu; var exponent = -149i;
  if (encoded != 0u) { coefficient |= 0x00800000u; exponent = i32(encoded) - 150; }
  if (coefficient == 0u) { return 0u; }
  let shift = exponent - EM_QUANTUM;
  if (shift < 0) { return ${t.INEXACT_INPUT}u; }
  let chunk = u32(shift) / 16u; let offset = u32(shift) % 16u;
  let shifted = coefficient << offset;
  let base = ${n}_base(row, (bits & 0x80000000u) != 0u);
  var error = ${n}_add_chunk(base, chunk, shifted & 0xffffu);
  error |= ${n}_add_chunk(base, chunk + 1u, shifted >> 16u);
  error |= ${n}_add_chunk(base, chunk + 2u, select(0u, coefficient >> (32u - offset), offset != 0u));
  return error;
}
// Scatter a full-width signed value (a whole ledger moving, for example).
fn ${n}_scatter_value(row: u32, value: ExactMass) -> u32 {
  let magnitude = el_magnitude(value);
  if (magnitude.error != 0u) { return magnitude.error; }
  let base = ${n}_base(row, el_negative(value));
  for (var i = 0u; i < EM_WORDS; i++) {
    let word = magnitude.value.words[i];
    ${n}_add_chunk(base, 2u * i, word & 0xffffu);
    ${n}_add_chunk(base, 2u * i + 1u, word >> 16u);
  }
  return 0u;
}
// Add raw counters (already chunk sums) from another accumulator.
fn ${n}_add_counter(row: u32, index: u32, counter: u32) {
  if (counter != 0u) { atomicAdd(&${i}[row * ${a}u + ${o}u + index], counter); }
}
fn ${n}_drain_half(base: u32) -> ExactMassResult {
  var result: ExactMass; var carry = 0u;
  for (var chunk = 0u; chunk < ${s}u; chunk++) {
    let counter = atomicExchange(&${i}[base + chunk], 0u);
    let sum = counter + carry;
    let wrapped = select(0u, 1u, sum < counter);
    let digit = sum & 0xffffu;
    carry = (sum >> 16u) | (wrapped << 16u);
    if ((chunk & 1u) == 0u) { result.words[chunk / 2u] = digit; }
    else { result.words[chunk / 2u] |= digit << 16u; }
  }
  if (carry != 0u || el_negative(result)) { return ExactMassResult(result, ${t.OVERFLOW}u); }
  return ExactMassResult(result, 0u);
}
// The row's signed total since the last drain; the counters are cleared.
fn ${n}_drain(row: u32) -> ExactMassResult {
  let positive = ${n}_drain_half(${n}_base(row, false));
  let negative = ${n}_drain_half(${n}_base(row, true));
  let error = positive.error | negative.error;
  if (error != 0u) { return ExactMassResult(ExactMass(), error); }
  return el_subtract(positive.value, negative.value);
}
`}var c=`peercompute.ulg.sph-wall-reservoir-authority.v0`,l=Object.freeze([`xMin`,`xMax`,`yMin`,`yMax`,`zMin`,`zMax`]),u=`infinite-fixed-temperature-reservoir`,d=`adiabatic`,f=`finite-heat-capacity-lumped-face`;function p(e,{label:t,readyStatus:n}){if(e.status!==n)throw TypeError(`${t}.status must be ${n}`);if(e.authoritative!==!0)throw TypeError(`${t}.authoritative must be true`);if(typeof e.source!=`string`||e.source.trim().length===0)throw TypeError(`${t}.source must be a nonempty string`);if(typeof e.defaultApplied!=`boolean`)throw TypeError(`${t}.defaultApplied must be boolean`)}function m(e,t){let n=Number(e);if(!Number.isFinite(n))throw RangeError(`${t} must be finite`);return n}function h(e,t){if(e!==`infinite-fixed-temperature-reservoir`&&e!==`adiabatic`&&e!==`finite-heat-capacity-lumped-face`)throw RangeError(`${t} must be ${u}, ${d} or ${f}`);return e}function g(e,t,{requireEveryFace:n=!1,label:r=`wallTemperaturesK`}={}){let i={};for(let a of l){if(n&&!Object.prototype.hasOwnProperty.call(e||{},a))throw TypeError(`${r}.${a} is required`);i[a]=m(e?.[a]??t,`${r}.${a}`)}return Object.freeze(i)}function _({wallTemperaturesK:e,wallReservoirAuthority:t=null,wallModel:n,wallFaceHeatCapacitiesJPerK:r=null,wallMaterial:i=null,wallThicknessM:a=null,defaultWallTemperatureK:o=0,source:s=`thermal-step-caller`,defaultSource:u=`sph-thermal-kernel-default`,sourceScenarioId:m=null}={}){let _=t!=null;if(_&&t?.schema!==`peercompute.ulg.sph-wall-reservoir-authority.v0`)throw TypeError(`wallReservoirAuthority must use ${c}`);_&&p(t,{label:`wallReservoirAuthority`,readyStatus:`wall-reservoir-authority-ready`});let v=_?h(t.model,`wallReservoirAuthority.model`):null,y=n===void 0?null:h(n,`wallModel`);if(_&&y!=null&&y!==v)throw RangeError(`wallModel must match wallReservoirAuthority.model`);let b=_?g(t.faces,o,{requireEveryFace:!0,label:`wallReservoirAuthority.faces`}):null;if(_&&t.exchangeEnabled!==(v!==`adiabatic`))throw TypeError(`wallReservoirAuthority.exchangeEnabled must match wallReservoirAuthority.model`);if(_&&t.finiteCapacity!==(v===`finite-heat-capacity-lumped-face`))throw TypeError(`wallReservoirAuthority.finiteCapacity must match wallReservoirAuthority.model`);let x=e!==void 0,S=x?g(e,o):null;if(_&&x){for(let e of l)if(S[e]!==b[e])throw RangeError(`wallTemperaturesK.${e} must match wallReservoirAuthority.faces.${e}`)}let C=!_&&!x&&y==null,w=v??y??`infinite-fixed-temperature-reservoir`,T=b??S??g(void 0,o),E=w===f,D=E?function(e,t){let n={};for(let r of l){let i=Number(e?.[r]);if(!Number.isFinite(i)||!(i>0))throw RangeError(`${t}.${r} must be a positive finite J/K`);n[r]=i}return Object.freeze(n)}(_?t.faceHeatCapacitiesJPerK:r,_?`wallReservoirAuthority.faceHeatCapacitiesJPerK`:`wallFaceHeatCapacitiesJPerK`):null,O=E?String(_?t.instanceId||``:globalThis.crypto?.randomUUID?.()||`wall-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`):null;if(E&&!O)throw TypeError(`wallReservoirAuthority.instanceId is required for finite walls`);let k=[];if(!_&&w!==`adiabatic`&&o===0)for(let t of l)x&&e&&typeof e==`object`&&Object.prototype.hasOwnProperty.call(e,t)&&e[t]!==void 0||k.push(t);return Object.freeze({schema:c,status:`wall-reservoir-authority-ready`,model:w,faces:T,exchangeEnabled:w!==d,finiteCapacity:E,implicitZeroKelvinFaces:Object.freeze(k),implicitZeroKelvinFaceCount:k.length,...E?{faceHeatCapacitiesJPerK:D,instanceId:O,wallMaterial:_?t.wallMaterial??null:i,wallThicknessM:_?t.wallThicknessM??null:a}:{},source:_?t.source:C?u:s,sourceScenarioId:t?.sourceScenarioId??m??null,defaultApplied:_?t.defaultApplied===!0:C,inheritedAuthority:_,authoritative:!0,scientificValidation:!1,fullPhysicsValidation:!1})}Object.freeze({STORAGE:globalThis.GPUBufferUsage?.STORAGE??128,COPY_SRC:globalThis.GPUBufferUsage?.COPY_SRC??4,COPY_DST:globalThis.GPUBufferUsage?.COPY_DST??8});function v(e){return`
fn finite_wall_energy_add(face: u32, energy_j: f32) {
  if (face >= 6u || energy_j == 0.0 || energy_j != energy_j
      || arrayLength(&${e}) < 64u) { return; }
  let word = 12u + face;
  var prior = atomicLoad(&${e}[word]);
  loop {
    let next = bitcast<u32>(bitcast<f32>(prior) + energy_j);
    let exchanged = atomicCompareExchangeWeak(&${e}[word], prior, next);
    if (exchanged.exchanged) { break; }
    prior = exchanged.old_value;
  }
}
`}var y=function({wordCount:e=9,quantumExponent:t=-149}={}){if(!Number.isInteger(e)||e<1||e>66||!Number.isInteger(t)||t<-1074||t>1023)throw RangeError(`Exact mass requires 1..66 words and a binary quantum exponent in -1074..1023`);let r=Object.freeze({schema:`peercompute.ulg.exact-mass-inventory.v1`,wordCount:e,quantumExponent:t,byteStride:e*4});return n.add(r),r}(),b=y.wordCount,x=Object.freeze({ROW_REJECTED:1,ARITHMETIC:2,OUTSIDE_DOMAIN:4,UNLEDGERED_WRITER:8,ROUTE:16});function S(e){if(!Number.isSafeInteger(e)||e<1)throw RangeError(`Exact energy record requires a positive row count`);return 2*e*b+4}`${i(y)}${o(y)}${x.UNLEDGERED_WRITER}${x.ROW_REJECTED}${x.ARITHMETIC}${x.OUTSIDE_DOMAIN}`,4*y.wordCount,Object.freeze({STORAGE:128,UNIFORM:64,COPY_SRC:4,COPY_DST:8});var C=Object.freeze({restitution:.3,friction:.3,baumgarte:.2,slopM:5e-4,restitutionThresholdMPerS:.05,iterations:8,source:`benchmark-fallback`});function w({bulkModulusPa:e=null,shearModulusPa:t=null,temperatureK:n=null,meltTemperatureK:r=null,baumgarte:i=C.baumgarte,slopM:a=C.slopM,restitutionThresholdMPerS:o=C.restitutionThresholdMPerS,iterations:s=C.iterations}={}){let c=Number(e),l=Number(t),u=Number(n),d=Number(r),f=Number.isFinite(c)&&c>0,p=Number.isFinite(u)&&u>0&&Number.isFinite(d)&&d>0;if(!f&&!p)return C;let m=f?Math.max(0,Math.log10(Math.max(c,1e8)/1e8)):1,h=Math.min(.78,Math.max(.16,.2+.14*m)),g=p?Math.min(1.15,Math.max(0,u/d)):.3,_=Math.max(.25,1-.65*g*g),v=Math.min(.85,Math.max(.05,h*_)),y=f&&Number.isFinite(l)&&l>0?Math.min(.75,Math.max(.05,l/c)):.38,b=Math.min(.65,Math.max(.12,.16+.32*(1-y)+.12*Math.min(1,g)));return Object.freeze({restitution:v,friction:b,baumgarte:i,slopM:a,restitutionThresholdMPerS:o,iterations:s,source:`derived-material-mechanics`})}var T=Object.freeze({ERR_CAPACITY:1,ERR_INTERPENETRATION:2,ERR_NONFINITE:4}),E={MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128};function D({bodyCount:e,maxPairs:t,activeColor:n,numColors:r,dt:i,dHat:a,kappa:o,restitution:s,muFriction:c,broadMargin:l,totalCandidatePairs:u}){let d=new ArrayBuffer(48),f=new Uint32Array(d),p=new Float32Array(d);return f[0]=e>>>0,f[1]=t>>>0,f[2]=n>>>0,f[3]=r>>>0,p[4]=i,p[5]=a,p[6]=o,p[7]=s,p[8]=c,p[9]=l,f[10]=u>>>0,f[11]=0,new Uint8Array(d)}function O(e,t){let n=0,r=0,i=0,a=0,o=0,s=0,c=0,l=1/0;for(let u=0;u<t;u++){let d=u*16,f=e[d+0],p=e[d+1],m=e[d+2],h=e[d+3],g=e[d+4],_=e[d+5],v=e[d+6],y=e[d+7],b=e[d+8],x=e[d+9],S=e[d+10],C=e[d+11];if(y>0){let t=e[d+15]>0?e[d+15]:1/y,l=C>0?1/C:0,u=t*g,h=t*_,w=t*v;n+=u,r+=h,i+=w,a+=p*w-m*h+l*b,o+=m*u-f*w+l*x,s+=f*h-p*u+l*S,c+=.5*t*(g*g+_*_+v*v)+.5*l*(b*b+x*x+S*S)}for(let n=u+1;n<t;n++){let t=n*16,r=f-e[t+0],i=p-e[t+1],a=m-e[t+2],o=Math.hypot(r,i,a)-(h+e[t+3]);o<l&&(l=o)}}return{P:[n,r,i],L:[a,o,s],ke:c,dMin:l}}function k(t,{bodyCount:n,maxPairs:r=Math.max(1,n*(n-1)>>1),wgslSource:i}={}){if(!t)throw TypeError(`[ulg2-ipc] GPUDevice required`);if(typeof i!=`string`||!i.length)throw TypeError(`[ulg2-ipc] Eshkol-emitted wgslSource required`);if(i.includes(`atomicCompareExchangeWeak`))throw Error(`[ulg2-ipc] Forbidden atomicCompareExchangeWeak CAS spin loop detected`);if(i.includes(`@workgroup_size(1)`))throw Error(`[ulg2-ipc] Forbidden @workgroup_size(1) kernel detected`);if(!Number.isInteger(n)||n<2)throw RangeError(`[ulg2-ipc] bodyCount >= 2 required`);let a=e(t),o=function(e){let t=`// === MODULE: `,n=e.indexOf(t);if(n<0)throw Error(`[ulg2-ipc] Emitted WGSL missing module markers`);let r=e.slice(0,n),i=e.slice(n).split(t).filter(Boolean),a=Object.create(null);for(let e of i){let t=e.indexOf(`
`),n=e.slice(0,t).replace(/\s*===\s*$/,``).trim();a[n]=`${r}
${e.slice(t+1)}`}return a}(i),s=[],c=E.STORAGE|E.COPY_SRC|E.COPY_DST,l=E.UNIFORM|E.COPY_DST,u=(e,t,n)=>{let r=a.ulg_gpu_arena_alloc(e,t,n);return s.push(r),r},d=n&1?n:n-1,f=n*(n-1)/2,p=a.ulg_gpu_pipeline_compile(o.ipc_broadphase,`ipc_clear_error_flags`),m=a.ulg_gpu_pipeline_compile(o.ipc_broadphase,`ipc_clear_step_counters`),h=a.ulg_gpu_pipeline_compile(o.ipc_broadphase,`ipc_detect_pairs`),g=a.ulg_gpu_pipeline_compile(o.ipc_broadphase,`ipc_finalize_pairs`),_=a.ulg_gpu_pipeline_compile(o.ipc_colored_solve,`ipc_colored_gs_pass`),v=a.ulg_gpu_pipeline_compile(o.ipc_colored_solve,`ipc_integrate_bodies`),y=a.ulg_gpu_pipeline_compile(o.ipc_csr_gather,`ipc_csr_barrier_gather`),b=n*64,x=u(b,c,`ipc-bodies`),S=u(b,c,`ipc-bodies-alt`),C=u(Math.max(1,r)*16,c,`ipc-pairs`),w=u(16,c,`ipc-status`),k=u(b,E.MAP_READ|E.COPY_DST,`ipc-bodies-read`),A=u(16,E.MAP_READ|E.COPY_DST,`ipc-status-read`),j=[],M=[];for(let e=0;e<d;e++){let t=u(48,l,`ipc-color-u-${e}`);j.push(t),M.push(a.ulg_gpu_bind_group_create(_,[[0,t],[1,x],[2,C],[3,w]]))}let N=j[0],P=a.ulg_gpu_bind_group_create(p,[[3,w]]),F=a.ulg_gpu_bind_group_create(m,[[3,w]]),I=a.ulg_gpu_bind_group_create(h,[[0,N],[1,x],[2,C],[3,w]]),L=a.ulg_gpu_bind_group_create(g,[[0,N],[3,w]]),R=a.ulg_gpu_bind_group_create(v,[[0,N],[1,x]]),z=null,B=0,V=null,H=0,U=null;return{bodyCount:n,maxPairs:r,numColors:d,hasCasSpinLoop:!1,writeBodies:function(e){if(e.length!==n*16)throw RangeError(`[ulg2-ipc] Expected ${n*16} floats, got ${e.length}`);a.ulg_gpu_arena_write(x,e)},stepSubsteps:function({numSubsteps:e=1,dt:t=.002,dHat:i=.04,kappa:o=2e3,restitution:s=.85,muFriction:c=.35,broadMargin:l=.02}={}){for(let e=0;e<d;e++)a.ulg_gpu_arena_write(j[e],D({bodyCount:n,maxPairs:r,activeColor:e,numColors:d,dt:t,dHat:i,kappa:o,restitution:s,muFriction:c,broadMargin:l,totalCandidatePairs:f}));let u=Math.max(1,Math.ceil(n/8)),y=Math.max(1,Math.ceil(r/64)),b=Math.max(1,Math.ceil(n/64)),x=a.ulg_gpu_encoder_begin(`ipc-step`),S=[[p,P,1,1,1]];for(let t=0;t<e;t++){t>0&&S.push([m,F,1,1,1]),S.push([h,I,u,u,1]),S.push([g,L,1,1,1]);for(let e=0;e<d;e++)S.push([_,M[e],y,1,1]);S.push([v,R,b,1,1])}a.ulg_gpu_dispatch_pass(x,S,`ipc-colored-gs-substeps`),a.ulg_gpu_submit(x)},runCsrGatherPass:async function({csrOffsets:e,csrNeighbors:i,dt:o=.002,dHat:s=.04,kappa:l=2e3}){let u=Math.max(16,Math.ceil(e.byteLength/16)*16),p=Math.max(16,Math.ceil(i.byteLength/16)*16);if(!z||u>B||!V||p>H){if((z||V)&&await t.queue.onSubmittedWorkDone(),!z||u>B){try{z?.destroy()}catch{}B=u,z=t.createBuffer({label:`ipc-csr-off`,size:B,usage:c})}if(!V||p>H){try{V?.destroy()}catch{}H=p,V=t.createBuffer({label:`ipc-csr-nb`,size:H,usage:c})}U=t.createBindGroup({layout:a.ulg_gpu_pipeline_get(y).getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:a.ulg_gpu_arena_get(N)}},{binding:1,resource:{buffer:a.ulg_gpu_arena_get(x)}},{binding:2,resource:{buffer:a.ulg_gpu_arena_get(S)}},{binding:3,resource:{buffer:z}},{binding:4,resource:{buffer:V}}]})}t.queue.writeBuffer(z,0,e),t.queue.writeBuffer(V,0,i),a.ulg_gpu_arena_write(N,D({bodyCount:n,maxPairs:r,activeColor:0,numColors:d,dt:o,dHat:s,kappa:l,restitution:0,muFriction:0,broadMargin:0,totalCandidatePairs:f}));let m=t.createCommandEncoder({label:`ipc-csr-gather`}),h=m.beginComputePass({label:`ipc-csr-gather-pass`});h.setPipeline(a.ulg_gpu_pipeline_get(y)),h.setBindGroup(0,U),h.dispatchWorkgroups(Math.ceil(n/64),1,1),h.end(),m.copyBufferToBuffer(a.ulg_gpu_arena_get(S),0,a.ulg_gpu_arena_get(x),0,b),t.queue.submit([m.finish()])},readState:async function(){let e=t.createCommandEncoder();e.copyBufferToBuffer(a.ulg_gpu_arena_get(x),0,a.ulg_gpu_arena_get(k),0,b),e.copyBufferToBuffer(a.ulg_gpu_arena_get(w),0,a.ulg_gpu_arena_get(A),0,16),t.queue.submit([e.finish()]);let r=a.ulg_gpu_arena_get(k),i=a.ulg_gpu_arena_get(A);await Promise.all([r.mapAsync(GPUMapMode.READ),i.mapAsync(GPUMapMode.READ)]);let o=new Float32Array(r.getMappedRange().slice(0)),s=new Uint32Array(i.getMappedRange().slice(0));return r.unmap(),i.unmap(),{bodies:o,status:{errorMask:s[0],errCapacity:(s[0]&T.ERR_CAPACITY)!==0,errInterpenetration:(s[0]&T.ERR_INTERPENETRATION)!==0,rawPairCount:s[1],activePairCount:s[2],impulseCount:s[3]},invariants:O(o,n)}},destroy(){try{z?.destroy()}catch{}try{V?.destroy()}catch{}z=null,V=null,U=null,a.ulg_gpu_destroy_owned(s)}}}export{y as a,v as c,o as d,i as f,w as i,_ as l,r as m,O as n,b as o,t as p,k as r,S as s,T as t,s as u};