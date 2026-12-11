/* 午夜标本馆 · 纯逻辑层
   不碰 DOM，可在 Node 里直接测试。 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.MuseumLogic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // 平票优先级（越靠前越优先）
  var RHYTHM_ORDER = ['night', 'chaos', 'day'];
  var SPECIES_ORDER = ['capybara', 'manul', 'fox', 'peregrine', 'collie'];

  function tally(answers) {
    var counts = {};
    var rhythm = { night: 0, day: 0, chaos: 0 };
    for (var i = 0; i < answers.length; i++) {
      var a = answers[i];
      counts[a.key] = (counts[a.key] || 0) + 1;
      if (a.rhythm && rhythm[a.rhythm] !== undefined) rhythm[a.rhythm] += 1;
    }
    return { counts: counts, rhythm: rhythm };
  }

  function topKeys(counts) {
    var max = 0;
    Object.keys(counts).forEach(function (k) {
      if (counts[k] > max) max = counts[k];
    });
    return Object.keys(counts).filter(function (k) { return counts[k] === max; });
  }

  function pickSpecies(answers, counts) {
    var leaders = topKeys(counts);
    if (leaders.length === 1) return leaders[0];

    // 1) 最后三题里谁出现得更多
    var tail = {};
    answers.slice(-3).forEach(function (a) { tail[a.key] = (tail[a.key] || 0) + 1; });
    var best = -1;
    var byTail = [];
    leaders.forEach(function (k) {
      var v = tail[k] || 0;
      if (v > best) { best = v; byTail = [k]; }
      else if (v === best) byTail.push(k);
    });
    if (byTail.length === 1) return byTail[0];

    // 2) 第 1 题的选择
    var first = answers[0] && answers[0].key;
    if (first && byTail.indexOf(first) !== -1) return first;

    // 3) 固定顺序兜底
    for (var i = 0; i < SPECIES_ORDER.length; i++) {
      if (byTail.indexOf(SPECIES_ORDER[i]) !== -1) return SPECIES_ORDER[i];
    }
    return byTail[0];
  }

  function pickRhythm(rhythm) {
    var best = -1;
    var leader = RHYTHM_ORDER[0];
    RHYTHM_ORDER.forEach(function (r) {
      if (rhythm[r] > best) { best = rhythm[r]; leader = r; }
    });
    return leader;
  }

  function clamp(n) {
    return Math.max(0, Math.min(100, Math.round(n)));
  }

  function jitter(n, rand) {
    return clamp(n + (rand() * 10 - 5));
  }

  // 分母一律用 answers.length，不写死 12 或 53
  function vitals(counts, total, rand) {
    var r = rand || Math.random;
    var n = Math.max(1, total);
    var manul = counts.manul || 0;
    var fox = counts.fox || 0;
    var peregrine = counts.peregrine || 0;
    var collie = counts.collie || 0;
    var capybara = counts.capybara || 0;

    return {
      social: jitter(100 - (manul + fox) / n * 100, r),
      drive: jitter(peregrine / n * 100, r),
      boundary: jitter((manul + capybara) / n * 100, r),
      empathy: jitter(collie / n * 100, r),
      chill: jitter((capybara + fox) / n * 100, r),
      suspicious: 60 + Math.floor(r() * 31) // 60~90，故意不解释
    };
  }

  function compute(answers, history, rand) {
    var t = tally(answers);
    var species = pickSpecies(answers, t.counts);
    var priorCount = 0;
    (history || []).forEach(function (k) { if (k === species) priorCount += 1; });

    return {
      species: species,
      rhythm: pickRhythm(t.rhythm),
      counts: t.counts,
      rhythmCounts: t.rhythm,
      vitals: vitals(t.counts, answers.length, rand),
      variant: priorCount >= 2
    };
  }

  return {
    tally: tally,
    topKeys: topKeys,
    pickSpecies: pickSpecies,
    pickRhythm: pickRhythm,
    vitals: vitals,
    compute: compute
  };
});
