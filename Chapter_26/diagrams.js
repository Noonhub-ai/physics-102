'use strict';

const ink = '#26354a';
const teal = '#287a77';
const purple = '#7964a5';
const plusColor = '#b75948';
const minusColor = '#426e9a';
const surface = '#f8fbfe';

function drawDiagram(canvas, diagram) {
  const pen = canvas.getContext('2d');
  pen.setTransform(2, 0, 0, 2, 0, 0);
  pen.fillStyle = surface;
  pen.fillRect(0, 0, 540, 285);
  pen.lineCap = 'round';
  pen.lineJoin = 'round';

  function path(points, color = ink, width = 2.4) {
    pen.beginPath();
    pen.moveTo(...points[0]);
    for (const point of points.slice(1)) pen.lineTo(...point);
    pen.lineWidth = width;
    pen.strokeStyle = color;
    pen.stroke();
  }

  function dot(x, y, radius, fill, stroke) {
    pen.beginPath();
    pen.arc(x, y, radius, 0, 2 * Math.PI);
    if (fill) {
      pen.fillStyle = fill;
      pen.fill();
    }
    if (stroke) {
      pen.strokeStyle = stroke;
      pen.lineWidth = 2;
      pen.stroke();
    }
  }

  function label(value, x, y, color = ink, size = 18, align = 'center') {
    pen.font = '650 ' + size + 'px system-ui, sans-serif';
    pen.textAlign = align;
    pen.textBaseline = 'middle';
    pen.fillStyle = color;
    pen.fillText(value, x, y);
  }

  function arrow(x1, y1, x2, y2, color = teal) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    path([[x1, y1], [x2, y2]], color, 2);
    path([[x2 - 9 * Math.cos(angle - .45), y2 - 9 * Math.sin(angle - .45)], [x2, y2],
      [x2 - 9 * Math.cos(angle + .45), y2 - 9 * Math.sin(angle + .45)]], color, 2);
  }

  function graph({ q, v, maxQ, maxV, slope, area, energy }) {
    const x = value => 80 + 410 * value / maxQ;
    const y = value => 225 - 180 * value / maxV;
    for (let i = 0; i <= 4; i++) {
      const tickQ = maxQ * i / 4;
      const tickV = maxV * i / 4;
      if (i > 0) {
        path([[x(0), y(tickV)], [x(maxQ), y(tickV)]], '#d9e4ee', 1);
        label(f(tickV), 69, y(tickV), ink, 15, 'right');
      }
      path([[x(tickQ), y(0)], [x(tickQ), y(maxV)]], '#d9e4ee', 1);
      label(f(tickQ), x(tickQ), 241, ink, 15);
    }
    if (area) {
      pen.beginPath();
      pen.moveTo(x(0), y(0));
      pen.lineTo(x(q), y(v));
      pen.lineTo(x(q), y(0));
      pen.closePath();
      pen.fillStyle = '#dcd4f4';
      pen.fill();
    }
    path([[x(0), y(maxV)], [x(0), y(0)], [x(maxQ) + 6, y(0)]]);
    const endQ = Math.min(maxV / slope, maxQ);
    path([[x(0), y(0)], [x(endQ), y(endQ * slope)]], teal, 3);
    pen.setLineDash([4, 5]);
    path([[x(0), y(v)], [x(q), y(v)], [x(q), y(0)]], purple, 1.5);
    pen.setLineDash([]);
    dot(x(q), y(v), 6.5, purple, '#fff');
    label('ΔV (V)', 80, 22);
    label('Charge q (μC)', 285, 267);
    if (area) label(energy === undefined ? 'Shaded area = stored energy' : 'Shaded area = ' + f(energy) + ' μJ', 486, 22, purple, 17, 'right');
  }

  function plates({ gap, height, dielectric, polarized = true, warning, plateVoltage, separation, vacuum }) {
    const distance = 105 + gap * 245;
    const left = 270 - distance / 2;
    const right = 270 + distance / 2;
    const halfHeight = 41 + 54 * height;
    const top = 143 - halfHeight;
    const bottom = 143 + halfHeight;
    pen.fillStyle = dielectric ? '#e4daf5' : '#e4f3f1';
    pen.fillRect(left, top, distance, bottom - top);
    path([[left, top], [left, bottom]], plusColor, 12);
    path([[right, top], [right, bottom]], minusColor, 12);
    const arrowColor = warning ? plusColor : teal;
    for (const fraction of [.28, .50, .72]) {
      const y = top + (bottom - top) * fraction;
      label('+', left - 20, y, plusColor);
      label('−', right + 20, y, minusColor);
      if (dielectric && polarized) {
        label('−', left + 15, y, purple, 15);
        label('+', right - 15, y, purple, 15);
      }
      const inset = dielectric ? 30 : 17;
      arrow(left + inset, y, right - inset, y, arrowColor);
    }
    label(dielectric ? 'Dielectric' : vacuum ? 'Vacuum gap' : 'Air gap', 270, top - 18, purple);
    if (plateVoltage !== undefined) {
      label('+' + f(plateVoltage) + ' V', left, top - 18, plusColor);
      label('0 V', right, top - 18, minusColor);
    }
    const y = Math.min(256, bottom + 24);
    path([[left, y - 6], [left, y + 6]], ink, 1.5);
    path([[right, y - 6], [right, y + 6]], ink, 1.5);
    path([[left, y], [right, y]], ink, 1.5);
    label(separation === undefined ? 'gap d' : 'd = ' + f(separation) + ' mm', 270, y + 16, ink, 17);
  }

  function rings({ ratio, isolated, inner, outer, spherical, coaxial }) {
    const x = 206;
    const y = 145;
    const boundary = 104;
    const r = isolated ? 40 : coaxial ? boundary * ratio : Math.max(12, boundary * ratio);
    if (!isolated) {
      dot(x, y, boundary + 11, '#b8cee7', minusColor);
      dot(x, y, boundary, '#eef7fa', minusColor);
    }
    dot(x, y, r, '#fbe5dc', plusColor);
    for (let i = 0; i < 8; i++) {
      const angle = (i + .5) * Math.PI / 4;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const end = isolated ? 114 : boundary - 5;
      arrow(x + (r + 4) * dx, y + (r + 4) * dy, x + end * dx, y + end * dy);
    }
    path([[x - r, y], [x, y]], plusColor);
    dot(x - r, y, 2.5, plusColor);
    label('a', x - r / 2 - 4, y - 13, plusColor, 17);
    if (!isolated) {
      path([[x, y], [x + boundary, y]], minusColor);
      dot(x + boundary, y, 3, minusColor);
      label('b', x + boundary / 2, y + 14, minusColor, 17);
    }
    dot(x, y, 3, ink);
    label(isolated ? 'Sphere (+)' : spherical ? 'Inner sphere (+)' : 'Inner conductor (+)', 350, 83, plusColor, 16, 'left');
    label(inner, 350, 110, plusColor, 18, 'left');
    label(isolated ? 'Reference at infinity' : 'Outer shell (−)', 350, 153, minusColor, 16, 'left');
    label(isolated ? 'V(∞) = 0' : outer, 350, 180, minusColor, 18, 'left');
    label('Radial field in air', 350, 220, teal, 14, 'left');
  }

  function circuit({ network, layout, voltage, parallelCharges, seriesReadings }) {
    const left = 55;
    const right = 485;
    const center = 141;
    const top = 86;
    const bottom = 198;
    function capacitor(x, y, value, name = '') {
      path([[x - 6, y - 19], [x - 6, y + 19]], purple, 3.5);
      path([[x + 6, y - 19], [x + 6, y + 19]], purple, 3.5);
      label(name + f(value) + ' μF', x, y - 33, purple);
    }
    function branch(x1, x2, y, values, name) {
      let start = x1;
      values.forEach((value, i) => {
        const x = x1 + (x2 - x1) * (i + 1) / (values.length + 1);
        path([[start, y], [x - 6, y]]);
        capacitor(x, y, value, Array.isArray(name) ? name[i] : name);
        start = x + 6;
      });
      path([[start, y], [x2, y]]);
    }
    function parallel(x1, x2, rows) {
      path([[x1, top], [x1, bottom]], parallelCharges ? plusColor : ink);
      path([[x2, top], [x2, bottom]], parallelCharges ? minusColor : ink);
      branch(x1, x2, top, rows[0], parallelCharges ? 'C₁ = ' : undefined);
      branch(x1, x2, bottom, rows[1], parallelCharges ? 'C₂ = ' : undefined);
      dot(x1, center, 4, ink);
      dot(x2, center, 4, ink);
    }
    if (layout === 'series') {
      branch(left, right, center, network[0], seriesReadings ? ['C₁ = ', 'C₂ = '] : undefined);
    }
    if (layout === 'parallelSeries') parallel(left, right, network);
    if (layout === 'parallelThenSeries') {
      parallel(left, 337, network);
      branch(337, right, center, network[2]);
    }
    if (layout === 'seriesAroundParallel') {
      branch(left, 169, center, network[0]);
      parallel(169, 371, [[network[1][0]], [network[1][1]]]);
      branch(371, right, center, network[2]);
    }
    dot(left, center, 5, plusColor);
    dot(right, center, 5, minusColor);
    if (seriesReadings) {
      const { charge, drops } = seriesReadings;
      const x1 = left + (right - left) / 3;
      const x2 = right - (right - left) / 3;
      for (const [i, x] of [x1, x2].entries()) {
        label('+', x - 17, center + 29, plusColor, 18);
        label('−', x + 17, center + 29, minusColor, 18);
        label((i === 0 ? 'ΔV₁ = ' : 'ΔV₂ = ') + f(drops[i]) + ' V', x, center + 62, teal);
      }
      path([[270, 73], [270, center]], '#a59abd', 1.5);
      dot(270, center, 4, purple);
      label('Middle node: ' + f(drops[1]) + ' V', 270, 54, purple);
      label('a: +' + f(voltage) + ' V', left - 23, center + 30, plusColor, 16, 'left');
      label('b: 0 V', right + 23, center + 30, minusColor, 16, 'right');
      label('Q₁ = Q₂ = ' + f(charge) + ' μC', 270, 251, teal);
    } else if (parallelCharges) {
      label('a: +' + f(voltage) + ' V', left + 12, center + 8, plusColor, 17, 'left');
      label('b: 0 V', right - 12, center + 8, minusColor, 17, 'right');
      label('ΔV₁ = ' + f(voltage) + ' V · Q₁ = ' + f(parallelCharges[0]) + ' μC', 270, top + 33, teal);
      label('ΔV₂ = ' + f(voltage) + ' V · Q₂ = ' + f(parallelCharges[1]) + ' μC', 270, bottom + 33, teal);
    } else {
      label('a (+)', 38, center + 22, plusColor, 16);
      label('b (−)', 502, center + 22, minusColor, 16);
      label('ΔV = ' + f(voltage) + ' V', 270, 252, teal);
    }
  }

  const handlers = { graph, plates, rings, circuit };
  handlers[diagram.type](diagram);
}
