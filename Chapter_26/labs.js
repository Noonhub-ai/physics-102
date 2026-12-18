'use strict';

const epsilon0 = 8.8541878128e-12;
const ke = 1 / (4 * Math.PI * epsilon0);
const format = new Intl.NumberFormat('en', { maximumSignificantDigits: 4, useGrouping: false });
const f = value => format.format(value);
const series = (...capacitors) => 1 / capacitors.reduce((sum, c) => sum + 1 / c, 0);
const range = (id, label, unit, min, max, step, value) => ({ id, label, unit, min, max, step, value });
const select = (id, label, options, value = 0) => ({ id, label, options, value });
const prediction = (question, options, correct, why) => ({ question, options, correct, why });
const practice = (question, unit, value, hint, steps) => ({ question, unit, value, hint, steps });
const result = (measurements, steps, diagram) => ({ measurements, steps, diagram });

const circuits = [
  {
    name: '26-19 · Two series branches', voltage: 90, network: [[3, 6], [2, 4]], layout: 'parallelSeries',
    reduce: () => [
      ['C for the 3 and 6 μF branch', series(3, 6)],
      ['C for the 2 and 4 μF branch', series(2, 4)],
      ['Equivalent capacitance Cₑq', series(3, 6) + series(2, 4)]
    ],
    readings: v => [[3, series(3, 6) * v], [6, series(3, 6) * v], [2, series(2, 4) * v], [4, series(2, 4) * v]],
    steps: [
      'Combine 3 μF and 6 μF in series. C for the top branch = (3 × 6)/(3 + 6) μF = 2 μF.',
      'Combine 2 μF and 4 μF in series. C for the bottom branch = (2 × 4)/(2 + 4) μF = 4/3 μF.',
      'The two reduced branches connect to the same nodes. Cₑq = (2 + 4/3) μF = 10/3 μF.'
    ],
    stages: [
      { title: 'Replace each series branch with one capacitor', layout: 'parallelSeries', network: [[2], [4 / 3]] }
    ],
    backtrack({ v }) {
      return [
        'Both branches have the full terminal voltage: ' + f(v) + ' V.',
        'Top branch: Q = (2 μF)(' + f(v) + ' V) = ' + f(2 * v) + ' μC on each capacitor.',
        'Bottom branch: Q = (4/3 μF)(' + f(v) + ' V) ≈ ' + f(4 * v / 3) + ' μC on each capacitor.'
      ];
    },
    description: 'Between terminals a and b, the top branch has 3 and 6 μF in series, and the bottom branch has 2 and 4 μF in series.'
  },
  {
    name: '26-23 · Parallel group in series with 20 μF', voltage: 15, network: [[15, 3], [6], [20]], layout: 'parallelThenSeries',
    reduce: () => [
      ['C for the 15 and 3 μF branch', series(15, 3)],
      ['C for the parallel group', series(15, 3) + 6],
      ['Equivalent capacitance Cₑq', series(series(15, 3) + 6, 20)]
    ],
    readings(v) {
      const q = this.reduce().at(-1)[1] * v;
      const groupV = q / 8.5;
      return [[15, 2.5 * groupV], [3, 2.5 * groupV], [6, 6 * groupV], [20, q]];
    },
    steps: [
      'Combine 15 μF and 3 μF in series. Their equivalent capacitance is (15 × 3)/(15 + 3) μF = 2.5 μF.',
      'Combine 2.5 μF and 6 μF in parallel. C for that group = 2.5 μF + 6 μF = 8.5 μF.',
      'Combine 8.5 μF and 20 μF in series. Cₑq = (8.5 × 20)/(8.5 + 20) μF ≈ 5.965 μF.'
    ],
    stages: [
      { title: 'Replace the 15 μF and 3 μF series pair', layout: 'parallelThenSeries', network: [[2.5], [6], [20]] },
      { title: 'Replace the 2.5 μF and 6 μF parallel group', layout: 'series', network: [[8.5, 20]] }
    ],
    backtrack({ q }) {
      const groupV = q / 8.5;
      return [
        'The 20 μF capacitor and the 8.5 μF parallel group share the terminal charge magnitude.',
        'Voltage across either parallel branch = (' + f(q) + ' μC)/(8.5 μF) ≈ ' + f(groupV) + ' V.',
        'Charge on the 15 μF and 3 μF capacitors = (2.5 μF)(' + f(groupV) + ' V) ≈ ' + f(2.5 * groupV) + ' μC each.',
        'Charge on the 6 μF capacitor = (6 μF)(' + f(groupV) + ' V) ≈ ' + f(6 * groupV) + ' μC.'
      ];
    },
    description: 'The 15 and 3 μF series branch is in parallel with 6 μF. That group is in series with 20 μF.'
  },
  {
    name: '26-26 · Parallel group between two 8 μF capacitors', voltage: 9, network: [[8], [6, 2], [8]], layout: 'seriesAroundParallel',
    reduce: () => [['C for the 6 and 2 μF group', 8], ['Equivalent capacitance Cₑq', series(8, 8, 8)]],
    readings(v) {
      const q = this.reduce().at(-1)[1] * v;
      return [[8, q], [6, 6 * q / 8], [2, 2 * q / 8], [8, q]];
    },
    steps: [
      'Combine 6 μF and 2 μF in parallel. C for the middle group = 6 μF + 2 μF = 8 μF.',
      'The reduced circuit has three 8 μF elements in series. 1/Cₑq = 1/(8 μF) + 1/(8 μF) + 1/(8 μF).',
      'Invert to find Cₑq = 8/3 μF.'
    ],
    stages: [
      { title: 'Replace the middle parallel pair', layout: 'series', network: [[8, 8, 8]] }
    ],
    backtrack({ v, q }) {
      return [
        'The three 8 μF series elements each drop ' + f(v) + ' V / 3 ≈ ' + f(v / 3) + ' V.',
        'The 6 μF and 2 μF capacitors each have the full voltage of the middle group.',
        'Charge on the 6 μF capacitor = (6 μF)(' + f(v / 3) + ' V) ≈ ' + f(6 * q / 8) + ' μC.',
        'Charge on the 2 μF capacitor = (2 μF)(' + f(v / 3) + ' V) ≈ ' + f(2 * q / 8) + ' μC.'
      ];
    },
    description: 'From a to b, an 8 μF capacitor is followed by a parallel pair of 6 and 2 μF, then a second 8 μF capacitor.'
  }
];

const labs = {
  1: {
    controls: [range('c', 'Capacitance C', 'μF', 1, 8, .5, 4), range('q', 'Magnitude Q on one plate', 'μC', 0, 80, 2, 24)],
    predict: prediction('At fixed capacitance, what happens to ΔV if the magnitude of plate charge doubles?', ['It halves', 'It doubles', 'It stays the same'], 1, 'ΔV = Q/C. Doubling Q doubles ΔV at fixed C.'),
    practice: practice('Problem 26-2. Two conductors carry +10.0 μC and −10.0 μC at 10.0 V. If their charges become +100 μC and −100 μC with the same geometry, find the new voltage.', 'V', 100, 'Use the magnitude on either plate to find C, then keep C fixed.', ['C = Q/ΔV', 'C = (10.0 μC)/(10.0 V) = 1.00 μF', 'ΔV = (100 μC)/(1.00 μF)', 'ΔV = 100 V']),
    compute({ c, q }) {
      const v = q / c;
      const positive = (q ? '+' : '') + f(q) + ' μC';
      const negative = (q ? '−' : '') + f(q) + ' μC';
      const graphQ = q || 4 * c;
      const graphV = graphQ / c;
      return result([
        ['Capacitance C', f(c) + ' μF'],
        ['Magnitude Q on either plate', f(q) + ' μC'],
        ['Net charge of both plates', '0 μC'],
        ['Potential difference ΔV', f(v) + ' V'],
        ['Graph slope 1/C', f(1 / c) + ' V/μC']
      ], [
        'Start with Q = CΔV.',
        'Rearrange to find ΔV = Q/C.',
        'ΔV = (' + f(q) + ' μC)/(' + f(c) + ' μF)',
        'ΔV = ' + f(v) + ' V',
        q === 0
          ? 'The origin gives 0/0 if you try to recover C. Use another point on the same line at Q = ' + f(graphQ) + ' μC.'
          : 'To find C from the graph, use the marked point and the origin. The slope is the change in voltage divided by the change in charge.',
        'Slope = (' + f(graphV) + ' V − 0 V)/(' + f(graphQ) + ' μC − 0 μC) ≈ ' + f(1 / c) + ' V/μC',
        'C = 1/slope = ' + f(c) + ' μF'
      ], {
        type: 'graph', q, v, maxQ: 80, maxV: v <= 20 ? 20 : v <= 40 ? 40 : 80, slope: 1 / c,
        plateCharges: { positive, negative },
        caption: 'The point shows Q = ' + f(q) + ' μC and ΔV = ' + f(v) + ' V. The slope of this graph is 1/C. The voltage axis expands when needed.'
      });
    }
  },
  2: {
    controls: [range('a', 'Area A of each plate', 'cm²', 1, 10, .1, 2.3), range('d', 'Plate separation d', 'mm', .5, 5, .1, 1.5), range('v', 'Battery voltage ΔV', 'V', 3, 30, 1, 12)],
    predict: prediction('The battery stays connected. What happens to the field if you double the gap?', ['It doubles', 'It halves', 'It stays the same'], 1, 'E = ΔV/d. A fixed battery voltage across twice the distance produces half the field.'),
    practice: practice(
      'Problem 26-8. For parallel plates in vacuum, A = 2.30 cm², d = 1.50 mm and ΔV = 12.0 V. Find the magnitude of charge on either plate.',
      'pC', epsilon0 * 2.30e-4 / 1.50e-3 * 12 * 1e12,
      'Convert the area and gap to SI units. Then find C before calculating Q.',
      [
        'A = 2.30 × 10⁻⁴ m²',
        'd = 1.50 × 10⁻³ m',
        'C = ε₀A/d',
        'C ≈ (8.854 × 10⁻¹² F/m)(2.30 × 10⁻⁴ m²)/(1.50 × 10⁻³ m)',
        'C ≈ 1.36 pF',
        'Q = CΔV',
        'Q ≈ (1.36 pF)(12.0 V)',
        'Q ≈ 16.3 pC'
      ]
    ),
    compute({ a, d, v }) {
      const c = epsilon0 * a * 1e-4 / (d * 1e-3) * 1e12;
      const q = c * v;
      const e = v / d; // V/mm and kV/m have the same numerical value.
      return result([
        ['Capacitance C', f(c) + ' pF'],
        ['Magnitude Q on either plate', f(q) + ' pC'],
        ['Electric field E', f(e) + ' kV/m']
      ], [
        'Convert area: ' + f(a) + ' cm² = ' + f(a) + ' × 10⁻⁴ m².',
        'Convert gap: ' + f(d) + ' mm = ' + f(d) + ' × 10⁻³ m.',
        'C = ε₀A/d',
        'C ≈ (8.854 × 10⁻¹² F/m)(' + f(a) + ' × 10⁻⁴ m²)/(' + f(d) + ' × 10⁻³ m)',
        'C ≈ ' + f(c) + ' × 10⁻¹² F = ' + f(c) + ' pF',
        'Q = CΔV',
        'Q ≈ (' + f(c) + ' pF)(' + f(v) + ' V)',
        'Q ≈ ' + f(q) + ' pC',
        'E = ΔV/d',
        'E = (' + f(v) + ' V)/(' + f(d) + ' × 10⁻³ m)',
        'E ≈ ' + f(e * 1000) + ' V/m = ' + f(e) + ' kV/m'
      ], {
        type: 'plates', gap: d / 5, height: a / 10,
        plateVoltage: v, separation: d,
        caption: 'Side view, with a facing area of ' + f(a) + ' cm² per plate. The battery holds the voltage at ' + f(v) + ' V across the plates. The negative plate is the 0 V reference. Arrows show the field direction from + to −. The spacing and plate sizes are schematic.'
      });
    }
  },
  3: {
    controls: [range('l', 'Cable length L', 'm', 10, 100, 1, 50), range('a', 'Inner conductor diameter 2a', 'mm', 1, 4, .01, 2.58), range('b', 'Outer conductor inner diameter 2b', 'mm', 5, 12, .01, 7.27), range('q', 'Charge magnitude Q', 'μC', 1, 15, .1, 8.1)],
    predict: prediction('With the same inner diameter and length, what happens to C if the outer conductor moves farther from the center?', ['It increases', 'It decreases', 'It stays the same'], 1, 'A larger b makes ln(b/a) larger, so C decreases.'),
    practice: practice(
      'Problem 26-5. A 50.0 m air-filled cable has conductor diameters of 2.58 mm and 7.27 mm at the gap. The inner conductor carries +8.10 μC and the outer conductor carries −8.10 μC. Find the voltage across the gap.',
      'kV', 8.10 / (2 * Math.PI * epsilon0 * 50 / Math.log(7.27 / 2.58) * 1e9),
      'Find the capacitance using the diameter ratio. Then use ΔV = Q/C.',
      [
        'a = 2.58 mm/2 = 1.29 mm',
        'b = 7.27 mm/2 = 3.635 mm',
        'b/a = 7.27/2.58 ≈ 2.818',
        'C = 2πε₀L / ln(b/a)',
        'C ≈ 2π(8.854 × 10⁻¹² F/m)(50.0 m) / ln(7.27/2.58)',
        'C ≈ 2.69 nF',
        'ΔV = Q/C',
        'ΔV ≈ (8.10 μC)/(2.685 nF)',
        'ΔV ≈ 3.02 kV'
      ]
    ),
    compute({ l, a: innerDiameter, b: outerDiameter, q }) {
      const a = innerDiameter / 2;
      const b = outerDiameter / 2;
      const ratio = b / a;
      const logarithm = Math.log(ratio);
      const c = 2 * Math.PI * epsilon0 * l / logarithm * 1e9;
      const v = q / c;
      return result([
        ['Inner conductor radius a', f(a) + ' mm'],
        ['Outer conductor inner radius b', f(b) + ' mm'],
        ['Radius ratio b/a', f(ratio)],
        ['Capacitance C', f(c) + ' nF'],
        ['Potential difference ΔV', f(v) + ' kV']
      ], [
        'a = ' + f(innerDiameter) + ' mm / 2 = ' + f(a) + ' mm',
        'b = ' + f(outerDiameter) + ' mm / 2 = ' + f(b) + ' mm',
        'b/a = (2b)/(2a) = ' + f(outerDiameter) + '/' + f(innerDiameter) + ' ≈ ' + f(ratio),
        'ln(b/a) ≈ ' + f(logarithm),
        'C = 2πε₀L / ln(b/a)',
        'C ≈ 2π(8.854 × 10⁻¹² F/m)(' + f(l) + ' m) / ln(' + f(outerDiameter) + '/' + f(innerDiameter) + ')',
        'C ≈ ' + f(c) + ' × 10⁻⁹ F = ' + f(c) + ' nF',
        'ΔV = Q/C',
        'ΔV ≈ (' + f(q) + ' μC)/(' + f(c) + ' nF)',
        'ΔV ≈ ' + f(v) + ' kV'
      ], {
        type: 'rings', coaxial: true, ratio: a / b,
        inner: 'a = ' + f(a) + ' mm', outer: 'b = ' + f(b) + ' mm',
        caption: 'The arrows point out from the positive core to the negative conducting shell. In the air gap, the radial field weakens as distance from the axis increases. The drawing shows field direction and treats the cable as long enough to neglect end effects.'
      });
    }
  },
  4: {
    controls: [select('mode', 'Geometry', ['Concentric shells', 'Isolated sphere']), range('a', 'Inner sphere radius a', 'cm', 2, 10, .5, 7), range('b', 'Outer shell inner radius b', 'cm', 12, 45, .5, 14), range('q', 'Charge magnitude Q', 'μC', .5, 6, .5, 4)],
    predict: prediction('What does the two-shell result approach as the outer shell moves very far away?', ['Zero capacitance', 'The capacitance of an isolated sphere', 'Infinite capacitance'], 1, 'As b approaches infinity, 1/b approaches zero and C approaches 4πε₀a.'),
    practice: practice(
      'Problem 26-4. An air-filled spherical capacitor has radii 7.00 cm and 14.0 cm. The magnitude of charge on each conductor is 4.00 μC. Find the potential difference between the shells.',
      'kV', 4e-9 * ke * (1 / .07 - 1 / .14),
      'Convert both radii to meters. Find C, then use ΔV = Q/C.',
      [
        'a = 7.00 cm = 0.0700 m',
        'b = 14.0 cm = 0.140 m',
        'C = 1/[kₑ(1/a − 1/b)]',
        'C ≈ 1/[(8.988 × 10⁹ N·m²/C²)(1/(0.0700 m) − 1/(0.140 m))]',
        'C ≈ 15.6 pF',
        'ΔV = Q/C',
        'ΔV ≈ (4.00 × 10⁻⁶ C)/(15.58 × 10⁻¹² F)',
        'ΔV ≈ 257 kV'
      ]
    ),
    compute({ mode, a, b, q }) {
      const isolated = mode === 1;
      const innerRadius = a / 100;
      const outerRadius = b / 100;
      const isolatedC = 1e12 * innerRadius / ke;
      const c = isolated ? isolatedC : isolatedC / (1 - innerRadius / outerRadius);
      const v = 1000 * q / c;
      const geometrySteps = isolated ? [
        'Choose V(∞) = 0.',
        'ΔV = V(a) − V(∞) = kₑQ/a',
        'C = Q/ΔV = a/kₑ',
        'C ≈ (' + f(innerRadius) + ' m)/(8.988 × 10⁹ N·m²/C²)'
      ] : [
        'b = ' + f(b) + ' cm = ' + f(outerRadius) + ' m',
        'ΔV = V(a) − V(b)',
        'Integrating E(r) = kₑQ/r² from a to b gives ΔV = kₑQ(1/a − 1/b).',
        'C = Q/ΔV = 1/[kₑ(1/a − 1/b)]',
        'C ≈ 1/[(8.988 × 10⁹ N·m²/C²)(1/(' + f(innerRadius) + ' m) − 1/(' + f(outerRadius) + ' m))]'
      ];
      const readings = [
        ['Capacitance C', f(c) + ' pF'],
        ['Potential difference ΔV', f(v) + ' kV']
      ];
      if (!isolated) readings.push(['Isolated sphere with the same radius a', f(isolatedC) + ' pF']);
      return result(readings, [
        'a = ' + f(a) + ' cm = ' + f(innerRadius) + ' m',
        ...geometrySteps,
        'C ≈ ' + f(c) + ' pF',
        'ΔV = Q/C',
        'ΔV ≈ (' + f(q) + ' × 10⁻⁶ C)/(' + f(c) + ' × 10⁻¹² F)',
        'ΔV ≈ ' + f(v) + ' kV'
      ], {
        type: 'rings', spherical: true, isolated, ratio: a / b,
        inner: 'a = ' + f(a) + ' cm', outer: 'b = ' + f(b) + ' cm',
        caption: isolated
          ? 'An isolated conducting sphere. The field extends outward and the reference potential is zero at infinity.'
          : 'The field in the gap points outward from the inner sphere (+Q) toward the inner surface of the outer shell (−Q). The radii a and b are measured from the center.'
      });
    }
  }
};

function twoCapacitorLab(inSeries) {
  return {
    controls: [range('c1', 'Capacitance C₁', 'μF', 1, 12, .5, 3), range('c2', 'Capacitance C₂', 'μF', 1, 12, .5, 6), range('v', 'Terminal voltage ΔV', 'V', 3, 30, 1, 12)],
    predict: inSeries
      ? prediction('If C₁ is smaller than C₂, which capacitor has the larger voltage drop?', ['C₁', 'C₂', 'Both are equal'], 0, 'Both carry the same charge magnitude. The smaller C gives the larger ΔV = Q/C.')
      : prediction('If C₁ is smaller than C₂, which capacitor stores the larger plate charge magnitude?', ['C₁', 'C₂', 'Both are equal'], 1, 'Both share the same voltage. The larger C gives the larger Q = CΔV.'),
    practice: inSeries
      ? practice(
        'A 3.0 μF capacitor and a 6.0 μF capacitor are in series across 12.0 V. Find the voltage across the 3.0 μF capacitor.',
        'V', 8, 'Find the equivalent capacitance and the common charge. Then divide that charge by 3.0 μF.',
        [
          'Cₑq = C₁C₂/(C₁ + C₂)',
          'Cₑq = (3.0 μF)(6.0 μF)/(3.0 μF + 6.0 μF) = 2.0 μF',
          'Q = CₑqΔV',
          'Q = (2.0 μF)(12.0 V) = 24 μC on either capacitor.',
          'ΔV₁ = Q/C₁',
          'ΔV₁ = (24 μC)/(3.0 μF) = 8.0 V',
          'ΔV₂ = Q/C₂',
          'ΔV₂ = (24 μC)/(6.0 μF) = 4.0 V',
          'Check: 8.0 V + 4.0 V = 12.0 V.'
        ]
      )
      : practice(
        'A 3.0 μF capacitor and a 6.0 μF capacitor are connected in parallel across 12.0 V. Find the total charge on their positive plates.',
        'μC', 108, 'Each capacitor has 12.0 V across it. Find each charge, then add the two charges.',
        [
          'ΔV₁ = ΔV₂ = 12.0 V',
          'Q₁ = C₁ΔV₁',
          'Q₁ = (3.0 μF)(12.0 V) = 36 μC',
          'Q₂ = C₂ΔV₂',
          'Q₂ = (6.0 μF)(12.0 V) = 72 μC',
          'Qₜₒₜ = Q₁ + Q₂',
          'Qₜₒₜ = 36 μC + 72 μC = 108 μC',
          'Check: Cₑq = 3.0 μF + 6.0 μF = 9.0 μF.',
          'CₑqΔV = (9.0 μF)(12.0 V) = 108 μC'
        ]
      ),
    compute({ c1, c2, v }) {
      const c = inSeries ? series(c1, c2) : c1 + c2;
      const q = c * v;
      const q1 = inSeries ? q : c1 * v;
      const q2 = inSeries ? q : c2 * v;
      const v1 = inSeries ? q1 / c1 : v;
      const v2 = inSeries ? q2 / c2 : v;
      return result([['Equivalent capacitance Cₑq', f(c) + ' μF'], [inSeries ? 'Common plate charge magnitude Q' : 'Total charge on the positive plates', f(q) + ' μC'], ['Plate charge magnitude on C₁', f(q1) + ' μC'], ['Plate charge magnitude on C₂', f(q2) + ' μC'], ['Voltage across C₁', f(v1) + ' V'], ['Voltage across C₂', f(v2) + ' V']], inSeries ? [
        '1/Cₑq = 1/C₁ + 1/C₂',
        'Cₑq = C₁C₂/(C₁ + C₂)',
        'Cₑq = (' + f(c1) + ' μF)(' + f(c2) + ' μF)/(' + f(c1) + ' μF + ' + f(c2) + ' μF) ≈ ' + f(c) + ' μF',
        'Q₁ = Q₂ = CₑqΔV',
        'Q ≈ (' + f(c) + ' μF)(' + f(v) + ' V) ≈ ' + f(q) + ' μC',
        'ΔV₁ = Q/C₁',
        'ΔV₁ ≈ (' + f(q) + ' μC)/(' + f(c1) + ' μF) ≈ ' + f(v1) + ' V',
        'ΔV₂ = Q/C₂',
        'ΔV₂ ≈ (' + f(q) + ' μC)/(' + f(c2) + ' μF) ≈ ' + f(v2) + ' V',
        'Check: ΔV₁ + ΔV₂ ≈ ' + f(v1) + ' V + ' + f(v2) + ' V ≈ ' + f(v) + ' V.'
      ] : [
        'Cₑq = C₁ + C₂',
        'Cₑq = ' + f(c1) + ' μF + ' + f(c2) + ' μF = ' + f(c) + ' μF',
        'ΔV₁ = ΔV₂ = ' + f(v) + ' V',
        'Q₁ = C₁ΔV₁',
        'Q₁ = (' + f(c1) + ' μF)(' + f(v) + ' V) = ' + f(q1) + ' μC',
        'Q₂ = C₂ΔV₂',
        'Q₂ = (' + f(c2) + ' μF)(' + f(v) + ' V) = ' + f(q2) + ' μC',
        'Qₜₒₜ = Q₁ + Q₂',
        'Qₜₒₜ = ' + f(q1) + ' μC + ' + f(q2) + ' μC = ' + f(q) + ' μC',
        'Check: CₑqΔV = (' + f(c) + ' μF)(' + f(v) + ' V) = ' + f(q) + ' μC'
      ], {
        type: 'circuit',
        network: inSeries ? [[c1, c2]] : [[c1], [c2]],
        layout: inSeries ? 'series' : 'parallelSeries',
        voltage: v,
        parallelCharges: inSeries ? undefined : [q1, q2],
        seriesReadings: inSeries ? { charge: q, drops: [v1, v2] } : undefined,
        caption: inSeries
          ? 'From left to right, C₁ drops ' + f(v1) + ' V and C₂ drops ' + f(v2) + ' V. With terminal b at 0 V, the isolated middle node is at ' + f(v2) + ' V. Each capacitor has a plate charge magnitude of ' + f(q) + ' μC.'
          : 'The two branches connect to the same nodes. With b as the 0 V reference, both branches have ' + f(v) + ' V across them. Q₁ and Q₂ are the positive plate charges.'
      });
    }
  };
}

labs[5] = twoCapacitorLab(false);
labs[6] = twoCapacitorLab(true);

const startingCircuit = 2; // Problem 26-26 is used by both questions.
labs[7] = {
  controls: [select('circuit', 'Chapter problem', circuits.map(circuit => circuit.name), startingCircuit), range('v', 'Terminal voltage ΔV', 'V', 3, 100, 1, circuits[startingCircuit].voltage)],
  onChange(id, state) {
    if (id === 'circuit') state.v = circuits[state.circuit].voltage;
  },
  predict: prediction('In Problem 26-26, the 6 μF and 2 μF capacitors connect to the same two nodes. What do they share?', ['The same charge', 'The same voltage', 'The same stored energy'], 1, 'The two share the same voltage because they are in parallel.'),
  practice: practice('Problem 26-26. Two 8 μF capacitors are in series with a middle group of 6 μF and 2 μF in parallel. At 9.0 V across the whole circuit, find the plate charge magnitude on the 6 μF capacitor.', 'μC', 18, 'First combine 6 μF and 2 μF in parallel. Then find the voltage across that group.', ['The two capacitors share both nodes, so add them in parallel. Cₚ = 6 μF + 2 μF = 8 μF.', 'The three 8 μF elements are in series. 1/Cₑq = 3/(8 μF), so Cₑq = 8/3 μF.', 'Each series element drops 9.0 V/3 = 3.0 V.', 'Q on the 6 μF capacitor = (6 μF)(3.0 V) = 18 μC']),
  compute({ circuit, v }) {
    const selected = circuits[circuit];
    const reductions = selected.reduce();
    const equivalent = reductions.at(-1)[1];
    const terminalCharge = equivalent * v;
    const readings = selected.readings(v);
    const labels = readings.map(([cap, q], i) => {
      const duplicate = readings.filter(([other]) => other === cap).length > 1;
      const label = f(cap) + ' μF' + (duplicate ? (i === 0 ? ' (left)' : ' (right)') : '');
      return [label, f(q) + ' μC · ' + f(q / cap) + ' V'];
    });
    return result([...reductions.map(([label, value]) => [label, f(value) + ' μF']), ['Charge at the positive terminal', f(terminalCharge) + ' μC'], ...labels], [
      ...selected.steps,
      'Terminal charge: Q = CₑqΔV ≈ (' + f(equivalent) + ' μF)(' + f(v) + ' V) ≈ ' + f(terminalCharge) + ' μC.',
      ...selected.backtrack({ v, q: terminalCharge }),
      ...readings.map(([cap, q], i) => labels[i][0] + ': ΔV = Q/C ≈ (' + f(q) + ' μC)/(' + f(cap) + ' μF) ≈ ' + f(q / cap) + ' V.')
    ], {
      type: 'circuit', network: selected.network, layout: selected.layout, voltage: v,
      caption: selected.description + ' The readings list charge magnitude and voltage for each component.',
      reductions: [
        ...selected.stages,
        { title: 'Replace the entire network with its equivalent capacitance', layout: 'series', network: [[equivalent]] }
      ]
    });
  }
};

labs[8] = {
  controls: [
    range('c', 'Capacitance C', 'μF', 1, 10, .5, 3),
    range('v', 'Potential difference ΔV', 'V', 1, 24, 1, 12),
    { ...range('d', 'Vacuum gap d', 'mm', .5, 5, .5, 2), target: 'density-controls' }
  ],
  predict: prediction('At fixed capacitance, what happens to U if the voltage is halved?', ['It stays the same', 'It is halved', 'It becomes one quarter'], 2, 'U is proportional to (ΔV)². Halving ΔV multiplies U by (½)² = ¼.'),
  practice: practice(
    'Problem 26-32. Find the energy stored in a 3.00 μF capacitor connected to a 6.00 V battery.',
    'μJ', 54, 'Use ½C(ΔV)² and square the voltage before multiplying.',
    [
      'U = ½C(ΔV)²',
      'U = ½(3.00 μF)(6.00 V)²',
      'U = ½(3.00 μF)(36.0 V²)',
      'U = 54.0 μJ',
      'At 12.0 V the energy would be 216 μJ, four times as large.'
    ]
  ),
  compute({ c, v, d }) {
    const q = c * v;
    const u = .5 * c * v ** 2;
    const e = v / (d * 1e-3);
    const density = .5 * epsilon0 * e ** 2 * 1e6;
    return result([
      ['Plate charge magnitude Q', f(q) + ' μC'],
      ['Stored energy U', f(u) + ' μJ']
    ], [
      'At intermediate charge q, the voltage is q/C. It rises from zero to the final ΔV.',
      'The shaded region is a triangle with base Q and height ΔV.',
      'Q = CΔV',
      'Q = (' + f(c) + ' μF)(' + f(v) + ' V) = ' + f(q) + ' μC',
      'U = ½QΔV',
      'U = ½(' + f(q) + ' μC)(' + f(v) + ' V) = ' + f(u) + ' μJ',
      'Since Q = CΔV, the same result follows from ½C(ΔV)². Here, 1 μC·V = 1 μJ.'
    ], {
      type: 'graph', q, v, maxQ: Math.ceil(c * 25 / 20) * 20, maxV: 24, slope: 1 / c, area: true, energy: u,
      caption: 'The triangle has base Q = ' + f(q) + ' μC and height ΔV = ' + f(v) + ' V. Its area is ' + f(u) + ' μJ. The charge axis rescales when capacitance changes.',
      density: {
        measurements: [
          ['Electric field E', f(e / 1000) + ' kV/m'],
          ['Energy density u', f(density) + ' μJ/m³']
        ],
        steps: [
          'd = ' + f(d) + ' mm = ' + f(d) + ' × 10⁻³ m',
          'E = ΔV/d',
          'E = (' + f(v) + ' V)/(' + f(d) + ' × 10⁻³ m) ≈ ' + f(e) + ' V/m',
          'For an ideal vacuum gap, substitute C = ε₀A/d and ΔV = Ed into U = ½C(ΔV)².',
          'U = ½ε₀E²(Ad), where Ad is the volume of the field region.',
          'u = U/(Ad) = ½ε₀E²',
          'u ≈ ½(8.854 × 10⁻¹² F/m)(' + f(e) + ' V/m)²',
          'u ≈ ' + f(density) + ' μJ/m³'
        ],
        drawing: { type: 'plates', gap: d / 5, height: .55, plateVoltage: v, separation: d, vacuum: true },
        caption: 'The potential difference is ' + f(v) + ' V across a ' + f(d) + ' mm vacuum gap. The arrows show the field direction from the positive plate to the negative plate.'
      }
    });
  }
};

labs[9] = {
  controls: [
    select('connection', 'Battery condition', ['Battery connected', 'Capacitor isolated'], 1),
    select('filled', 'State shown', ['Empty gap', 'Filled gap'], 1),
    range('k', 'Relative permittivity κ', '', 1, 8, .5, 5),
    range('c0', 'Empty-gap capacitance C₀', 'nF', .2, 4, .1, .4),
    range('v0', 'Empty-gap voltage ΔV₀', 'V', 20, 500, 5, 500)
  ],
  predict: prediction('A dielectric with κ > 1 fills an isolated, charged capacitor. What stays fixed?', ['Charge Q', 'Voltage ΔV', 'Stored energy U'], 0, 'There is no path for free charge to leave the isolated plates. Increasing C lowers both ΔV = Q/C and U = Q²/(2C).'),
  practice: practice(
    'Problem 26-49. A mica-filled 2.00 nF capacitor at 100 V is isolated. The mica (κ = 5.00) is withdrawn slowly. How much work must an external agent do?',
    'μJ', 40, 'Hold Q fixed and subtract the initial energy from the final energy.',
    [
      'Q = CᵢΔVᵢ',
      'Q = (2.00 nF)(100 V) = 200 nC',
      'C after withdrawal = Cᵢ/κ',
      'C after withdrawal = 2.00 nF/5.00 = 0.400 nF',
      'ΔV after withdrawal = Q/C₀',
      'ΔV after withdrawal = (200 nC)/(0.400 nF) = 500 V',
      'U = ½C(ΔV)²',
      'Initial energy = ½(2.00 nF)(100 V)² = 10.0 μJ',
      'Final energy = ½(0.400 nF)(500 V)² = 50.0 μJ',
      'For slow withdrawal with no losses, external work equals the increase in stored energy.',
      'W = 50.0 μJ − 10.0 μJ = 40.0 μJ'
    ]
  ),
  compute({ connection, filled, k, c0, v0 }) {
    const isolated = connection === 1;
    const q0 = c0 * v0;
    const u0 = .0005 * c0 * v0 ** 2;
    const c = c0 * k;
    const v = isolated ? v0 / k : v0;
    const q = isolated ? q0 : c * v;
    const u = .0005 * c * v ** 2;
    const comparison = [
      ['C', c0, c, 'nF'],
      ['Q', q0, q, 'nC'],
      ['ΔV', v0, v, 'V'],
      ['U', u0, u, 'μJ']
    ];
    const fixed = isolated ? 'Q' : 'ΔV';
    const current = filled ? 2 : 1;
    const steps = [
      'Empty gap: Q₀ = C₀ΔV₀',
      'Q₀ = (' + f(c0) + ' nF)(' + f(v0) + ' V) = ' + f(q0) + ' nC',
      'U₀ = ½C₀(ΔV₀)²',
      'U₀ = ½(' + f(c0) + ' nF)(' + f(v0) + ' V)² = ' + f(u0) + ' μJ',
      'Filled gap: C = κC₀',
      'C = ' + f(k) + ' × ' + f(c0) + ' nF = ' + f(c) + ' nF',
      ...(isolated ? [
        'Isolation keeps Q = Q₀ = ' + f(q0) + ' nC.',
        'ΔV = Q₀/C = ΔV₀/κ',
        'ΔV = (' + f(q0) + ' nC)/(' + f(c) + ' nF) ≈ ' + f(v) + ' V'
      ] : [
        'The battery holds ΔV = ΔV₀ = ' + f(v0) + ' V.',
        'Q = CΔV₀ = κQ₀',
        'Q = (' + f(c) + ' nF)(' + f(v0) + ' V) = ' + f(q) + ' nC'
      ]),
      'U = ½C(ΔV)²',
      'U ≈ ½(' + f(c) + ' nF)(' + f(v) + ' V)² ≈ ' + f(u) + ' μJ',
      'Unit conversion: 1 nF·V² = 1 nJ = 0.001 μJ.'
    ];
    if (isolated) {
      steps.push('For slow, lossless removal, W = U₀ − U.',
        'W ≈ ' + f(u0) + ' μJ − ' + f(u) + ' μJ ≈ ' + f(u0 - u) + ' μJ');
    }
    return result(comparison.map(row => [row[0], f(row[current]) + ' ' + row[3]]), steps, {
      type: 'plates', gap: .62, height: .7, dielectric: Boolean(filled),
      polarized: k > 1, plateVoltage: filled ? v : v0, comparison, fixed,
      constraint: isolated ? 'Isolated · Q = ' + f(q0) + ' nC' : 'Connected · ΔV = ' + f(v0) + ' V',
      caption: (filled && k > 1 ? 'Purple signs show bound charges in the dielectric. They create a field opposing the field of the free plate charges. ' : 'Arrows point from the positive plate to the negative plate. ') +
        (isolated ? 'With no conducting path, the free charge on each plate stays fixed.' : 'The battery can transfer charge to maintain the same voltage.')
    });
  }
};

labs[10] = {
  controls: [range('a', 'Area A of each plate', 'cm²', .5, 5, .05, 1.75), range('d', 'Plate separation d', 'mm', .02, .2, .005, .04), range('k', 'Relative permittivity κ', '', 1, 8, .1, 2.1), range('strength', 'Dielectric strength Eₘₐₓ', 'MV/m', 5, 80, 1, 60), range('v', 'Applied voltage ΔV', 'kV', .1, 10, .1, 1.2)],
  predict: prediction('For the same material, what happens to the breakdown voltage if the gap is doubled?', ['It doubles', 'It halves', 'It stays the same'], 0, 'The ideal threshold is ΔVₘₐₓ = Eₘₐₓd. Doubling the gap doubles the threshold voltage.'),
  practice: practice('Problem 26-45. For the given Teflon model, Eₘₐₓ = 60 MV/m and d = 0.040 mm. Find the ideal breakdown voltage.', 'kV', 2.4, 'Use 1 MV/m × 1 mm = 1 kV.', ['d = 4.0 × 10⁻⁵ m', 'Eₘₐₓ = 6.0 × 10⁷ V/m', 'ΔVₘₐₓ = Eₘₐₓd = 2400 V = 2.4 kV', 'Using κ = 2.1 and A = 1.75 cm² gives C ≈ 81.35 pF before breakdown.']),
  compute({ a, d, k, strength, v }) {
    const c = k * epsilon0 * a * 1e-4 / (d * 1e-3) * 1e12;
    const limit = strength * d;
    const field = v / d;
    const threshold = Math.abs(v - limit) < 1e-9;
    const exceeds = v > limit && !threshold;
    const status = threshold ? 'At the threshold' : exceeds ? 'Above the threshold' : 'Below the threshold';
    return result([['Ideal capacitance before breakdown', f(c) + ' pF'], ['Applied field E', f(field) + ' MV/m'], ['Ideal breakdown voltage', f(limit) + ' kV'], ['Model comparison', status]], [
      'A = ' + f(a) + ' × 10⁻⁴ m²',
      'd = ' + f(d) + ' × 10⁻³ m',
      'C = κε₀A/d ≈ ' + f(c) + ' pF for an insulating gap.',
      'ΔVₘₐₓ = (' + f(strength) + ' MV/m)(' + f(d) + ' mm) = ' + f(limit) + ' kV',
      'E = ΔV/d = ' + f(field) + ' MV/m',
      'Compare with ' + f(strength) + ' MV/m. ' + status + '.'
    ], { type: 'plates', dielectric: true, gap: d / .2, height: a / 5, warning: exceeds || threshold, caption: status + ' in the ideal uniform-field model. Actual operating voltage ratings depend on the capacitor and its construction.' });
  }
};

const byId = id => document.getElementById(id);
const lab = labs[Number(document.querySelector('[data-lab]').dataset.lab)];
const state = {};
const controls = new Map();
const make = (tag, content) => {
  const element = document.createElement(tag);
  if (content !== undefined) element.textContent = content;
  return element;
};

function refresh() {
  for (const [id, { input, control, output }] of controls) {
    input.value = state[id];
    if (output) output.value = f(state[id]) + (control.unit ? ' ' + control.unit : '');
    if (id === 'b' && 'mode' in state) input.disabled = state.mode === 1;
  }
  const { measurements, steps, diagram } = lab.compute(state);
  const renderReadings = (id, readings) => {
    byId(id).replaceChildren(...readings.map(([label, value]) => {
      const row = make('div');
      row.className = 'metric';
      row.append(make('dt', label), make('dd', value));
      return row;
    }));
  };
  renderReadings('measurements', measurements);
  byId('live-steps').replaceChildren(...steps.map(step => make('li', step)));
  byId('diagram-description').textContent = diagram.caption;
  if (diagram.plateCharges) {
    const positivePlate = byId('positive-plate');
    const negativePlate = byId('negative-plate');
    if (positivePlate) positivePlate.textContent = diagram.plateCharges.positive;
    if (negativePlate) negativePlate.textContent = diagram.plateCharges.negative;
  }
  drawDiagram(byId('diagram'), diagram);
  if (diagram.comparison && byId('comparison-body')) {
    byId('constraint').textContent = diagram.constraint;
    byId('comparison-body').replaceChildren(...diagram.comparison.map(([name, empty, filled, unit]) => {
      const row = make('tr');
      const heading = make('th', name);
      heading.scope = 'row';
      if (name === diagram.fixed) row.className = 'fixed';
      row.append(heading, make('td', f(empty) + ' ' + unit), make('td', f(filled) + ' ' + unit));
      return row;
    }));
  }
  const densityDiagram = byId('density-diagram');
  if (densityDiagram && diagram.density) {
    const { measurements, steps, drawing, caption } = diagram.density;
    renderReadings('density-measurements', measurements);
    byId('density-steps').replaceChildren(...steps.map(step => make('li', step)));
    byId('density-description').textContent = caption;
    drawDiagram(densityDiagram, drawing);
  }
  const reducedDiagrams = byId('reduced-diagrams');
  if (reducedDiagrams && diagram.reductions) {
    reducedDiagrams.replaceChildren(...diagram.reductions.map(({ title, layout, network }, index) => {
      const section = make('section');
      const heading = make('h3', (index + 1) + '. ' + title);
      const frame = make('div');
      frame.className = 'visual';
      const canvas = make('canvas');
      canvas.width = 1080;
      canvas.height = 570;
      canvas.setAttribute('role', 'img');
      const values = network.map(row => row.map(f).join(' and ') + ' μF').join(', ');
      canvas.setAttribute('aria-label', title + '. Capacitances shown: ' + values + '.');
      frame.append(canvas);
      section.append(heading, frame);
      drawDiagram(canvas, { type: 'circuit', layout, network, voltage: diagram.voltage });
      return section;
    }));
  }
}

for (const control of lab.controls) {
  const { id, label, value, options } = control;
  state[id] = value;
  const wrapper = make('label');
  wrapper.className = 'control';
  const title = make('span', label);
  const input = make(options ? 'select' : 'input');
  input.id = 'control-' + id;
  let output;
  if (options) {
    options.forEach((option, index) => {
      const item = make('option', option);
      item.value = index;
      input.append(item);
    });
  } else {
    input.type = 'range';
    input.min = control.min;
    input.max = control.max;
    input.step = control.step;
    output = make('output');
    output.htmlFor.add(input.id);
    title.append(output);
  }
  wrapper.append(title, input);
  (byId(control.target || 'controls') || byId('controls')).append(wrapper);
  controls.set(id, { input, output, control });
  input.addEventListener(options ? 'change' : 'input', () => {
    state[id] = Number(input.value);
    lab.onChange?.(id, state);
    refresh();
  });
}

const check = lab.predict;
byId('prediction-text').textContent = check.question;
check.options.forEach((option, index) => {
  const button = make('button', option);
  button.type = 'button';
  button.addEventListener('click', () => {
    byId('prediction-feedback').textContent = (index === check.correct ? 'Correct. ' : 'Try again. ') + check.why;
  });
  byId('choices').append(button);
});

const exercise = lab.practice;
const practiceNote = make('p', 'Use the values in this question even if you changed the experiment. Answers within 2% are accepted.');
practiceNote.className = 'note';
byId('practice-question').before(practiceNote);
byId('practice-question').textContent = exercise.question;
byId('answer-label').textContent = 'Your answer in ' + exercise.unit;
byId('practice-steps').replaceChildren(...exercise.steps.map(step => make('li', step)));
byId('practice-form').addEventListener('submit', event => {
  event.preventDefault();
  const guess = byId('answer').valueAsNumber;
  const correct = Math.abs(guess - exercise.value) <= Math.abs(exercise.value) * .02;
  byId('answer-feedback').textContent = correct ? 'Correct. ' + f(exercise.value) + ' ' + exercise.unit + ' is the calculated result.' : exercise.hint;
});
byId('answer').addEventListener('input', () => { byId('answer-feedback').textContent = ''; });
byId('reset').addEventListener('click', () => {
  for (const control of lab.controls) state[control.id] = control.value;
  byId('prediction-feedback').textContent = '';
  byId('live-solution').open = false;
  if (byId('circuit-reductions')) byId('circuit-reductions').open = false;
  if (byId('density-solution')) byId('density-solution').open = false;
  refresh();
});
refresh();
