/* 午夜标本馆 · 交互层
   门厅 → 12 题 → 标本标签。零依赖。 */
(function () {
  'use strict';

  var D = window.MUSEUM_DATA;
  var Logic = window.MuseumLogic;

  var HISTORY_KEY = 'museum:history';
  var MAX_HISTORY = 40;

  var VITALS = [
    ['社交电量', 'social'],
    ['行动力', 'drive'],
    ['边界感', 'boundary'],
    ['共情力', 'empathy'],
    ['松弛度', 'chill'],
    ['可疑度', 'suspicious']
  ];

  var state = {
    answers: [],
    index: 0,
    current: [],
    locked: false,
    result: null
  };

  var intro = document.getElementById('screen-intro');
  var quiz = document.getElementById('screen-quiz');
  var resultScreen = document.getElementById('screen-result');
  var qIndexEl = document.getElementById('qIndex');
  var qTextEl = document.getElementById('qText');
  var optionsEl = document.getElementById('options');
  var progressEl = document.getElementById('progressBar');
  var labelMount = document.getElementById('labelMount');
  var eggEl = document.getElementById('egg');

  // ---------- 小工具 ----------

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function randomInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function randomSerial(key) {
    var letter = (D.species[key] && D.species[key].letter) || 'X';
    return letter + '-' + pad2(randomInt(0, 99)) + pad2(randomInt(0, 99));
  }

  function randomTime() {
    var hours = [23, 0, 1, 2, 3, 4];
    return pad2(hours[randomInt(0, hours.length - 1)]) + ':' + pad2(randomInt(0, 59));
  }

  function today() {
    var d = new Date();
    return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate());
  }

  function loadHistory() {
    try {
      var raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistory(list) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(-MAX_HISTORY)));
    } catch (e) { /* 隐私模式忽略 */ }
  }

  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  // ---------- 流程 ----------

  function show(name) {
    intro.hidden = name !== 'intro';
    quiz.hidden = name !== 'quiz';
    resultScreen.hidden = name !== 'result';
    window.scrollTo(0, 0);
  }

  function start() {
    state.answers = [];
    state.index = 0;
    state.locked = false;
    state.result = null;
    show('quiz');
    renderQuestion();
  }

  function renderQuestion() {
    var q = D.questions[state.index];
    state.current = shuffle(q.options);

    qIndexEl.textContent = pad2(state.index + 1) + ' / ' + pad2(D.questions.length);
    qTextEl.textContent = q.text;
    optionsEl.innerHTML = '';

    state.current.forEach(function (opt) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';

      var label = document.createElement('span');
      label.textContent = opt.text;

      var mark = document.createElement('span');
      mark.className = 'mark';
      mark.textContent = '已登记';

      btn.appendChild(label);
      btn.appendChild(mark);
      btn.addEventListener('click', function () { pick(opt, btn); });
      optionsEl.appendChild(btn);
    });

    progressEl.style.width = (state.index / D.questions.length * 100) + '%';
  }

  function pick(opt, btn) {
    if (state.locked) return;
    state.locked = true;
    btn.classList.add('picked');

    state.answers.push({ key: opt.key, rhythm: opt.rhythm || null });

    setTimeout(function () {
      state.locked = false;
      state.index += 1;
      if (state.index >= D.questions.length) finish();
      else renderQuestion();
    }, 200);
  }

  function finish() {
    var history = loadHistory();
    var result = Logic.compute(state.answers, history);

    result.serial = randomSerial(result.species);
    result.time = randomTime();
    result.date = today();
    state.result = result;

    saveHistory(history.concat([result.species]));
    renderResult();
    show('result');
  }

  // ---------- 结果渲染 ----------

  function metaRow(label, value) {
    return '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>';
  }

  function labelHTML(r) {
    var sp = D.species[r.species];
    var rhythmLine = D.rhythmLines[r.rhythm + '|' + r.species] || '';

    var vitalRows = VITALS.map(function (v) {
      var value = r.vitals[v[1]];
      return '<div class="vital">' +
        '<span class="vital-name">' + v[0] + '</span>' +
        '<span class="bar"><i style="width:' + value + '%"></i></span>' +
        '<span class="vital-num">' + value + '%</span>' +
        '</div>';
    }).join('');

    var seal = r.variant
      ? '<div class="seal"><b>个体变异</b><span>建议单独存放</span></div>' : '';

    var variant = r.variant
      ? '<div class="variant">' +
          '<p><b>变异种 · ' + sp.variant.title + '</b></p>' +
          '<p>特征：' + sp.variant.text + '</p>' +
          '<p>标签加盖：' + sp.variant.tag + '</p>' +
        '</div>' : '';

    return '' +
      '<article class="label">' +
        seal +
        '<header class="label-head">' +
          '<span class="label-museum js-egg">午 夜 标 本 馆</span>' +
          '<span class="label-no">编号 ' + r.serial + '</span>' +
        '</header>' +
        '<div class="rule"></div>' +
        '<h2 class="label-species">' + sp.name + '</h2>' +
        '<p class="label-latin">' + sp.latin + '</p>' +
        (sp.alias ? '<p class="label-alias">俗名：' + sp.alias + '</p>' : '') +
        '<p class="label-verdict">' + sp.verdict + '</p>' +
        '<div class="rule"></div>' +
        '<dl class="meta">' +
          metaRow('采集地', sp.site) +
          metaRow('采集时间', r.time) +
          metaRow('馆藏编号', sp.code) +
        '</dl>' +
        '<div class="rule"></div>' +
        '<section class="label-block"><h3>鉴定意见</h3><p>' + sp.finding + '</p></section>' +
        '<div class="rule"></div>' +
        '<section class="label-block"><h3>体征读数</h3><div class="vitals">' + vitalRows + '</div></section>' +
        '<div class="rule"></div>' +
        '<section class="label-block"><h3>处理规范</h3><p>' + sp.handling + '</p></section>' +
        variant +
        '<div class="rule"></div>' +
        '<dl class="meta">' +
          metaRow('同馆好友', sp.friend) +
          metaRow('建议存放', sp.storage) +
        '</dl>' +
        '<p class="label-highlight">' + sp.highlight + '</p>' +
        '<div class="rule"></div>' +
        '<footer class="label-foot">' +
          '<span>写于 ' + r.date + '</span>' +
          '<span>值班记录员 □</span>' +
          '<span>复核 □</span>' +
        '</footer>' +
        (rhythmLine
          ? '<p class="rhythm-line">' + D.rhythms[r.rhythm] + ' · ' + sp.name + '　' + rhythmLine + '</p>'
          : '') +
      '</article>';
  }

  function renderResult() {
    labelMount.innerHTML = labelHTML(state.result);
    var marks = labelMount.querySelectorAll('.js-egg');
    for (var i = 0; i < marks.length; i++) bindEgg(marks[i]);
  }

  // ---------- 彩蛋：点标题 13 下 ----------

  var eggCount = 0;
  var eggTimer = null;

  function bindEgg(el) {
    if (!el || el.dataset.eggBound === '1') return;
    el.dataset.eggBound = '1';
    el.addEventListener('click', function () {
      eggCount += 1;
      if (eggCount < 13) return;
      eggCount = 0;
      showEgg();
    });
  }

  function showEgg() {
    eggEl.classList.add('show');
    clearTimeout(eggTimer);
    eggTimer = setTimeout(function () {
      eggEl.classList.remove('show');
    }, 5000);
  }

  // ---------- 导出标签 PNG ----------

  function buildLabelCanvas(r) {
    var sp = D.species[r.species];
    var width = 640;
    var pad = 44;

    var probe = document.createElement('canvas');
    probe.width = width;
    probe.height = 2600;
    var height = drawLabel(probe.getContext('2d'), r, sp, width, pad, 0);

    var scale = 2;
    var canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = Math.ceil(height) * scale;

    var ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    drawLabel(ctx, r, sp, width, pad, Math.ceil(height));
    return canvas;
  }

  // totalHeight 为 0 时只测量、不绘制背景
  function drawLabel(ctx, r, sp, width, pad, totalHeight) {
    var inner = width - pad * 2;
    var SERIF = '"Songti SC", "SimSun", serif';
    var SANS = '"PingFang SC", "Microsoft YaHei", sans-serif';
    var MONO = 'Consolas, "Courier New", monospace';
    var INK = '#1A1A1A';
    var SOFT = '#4A453E';
    var GRAY = '#6B6259';
    var RED = '#C0392B';
    var PAPER = '#F4F1EA';

    if (totalHeight > 0) {
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, width, totalHeight);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.strokeRect(14.5, 14.5, width - 29, totalHeight - 29);
    }

    var pos = { y: pad + 6 };

    function wrap(str, font, maxWidth) {
      ctx.font = font;
      var lines = [];
      var line = '';
      for (var i = 0; i < str.length; i++) {
        var test = line + str.charAt(i);
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = str.charAt(i);
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);

      // 避免中文标点落在行首
      var PUNCT = '，。、；：？！）》」』”’%,.';
      for (var k = 1; k < lines.length; k++) {
        while (lines[k] && PUNCT.indexOf(lines[k].charAt(0)) !== -1) {
          lines[k - 1] += lines[k].charAt(0);
          lines[k] = lines[k].slice(1);
        }
      }
      return lines.filter(function (l) { return l.length > 0; });
    }

    function text(str, opt) {
      opt = opt || {};
      var size = opt.size || 13;
      var font = opt.font || (size + 'px ' + SANS);
      var lh = Math.round(size * (opt.lineHeight || 1.8));
      var lines = wrap(str, font, opt.width || inner);
      ctx.font = font;
      ctx.fillStyle = opt.color || INK;
      ctx.textAlign = opt.align || 'left';
      var x = opt.x !== undefined ? opt.x : (opt.align === 'right' ? width - pad : pad);
      for (var i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], x, pos.y + size);
        pos.y += lh;
      }
    }

    function rule() {
      pos.y += 8;
      ctx.strokeStyle = INK;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad, pos.y + 0.5);
      ctx.lineTo(width - pad, pos.y + 0.5);
      ctx.stroke();
      ctx.globalAlpha = 1;
      pos.y += 16;
    }

    function metaRows(rows) {
      rows.forEach(function (row) {
        ctx.font = '11px ' + MONO;
        ctx.fillStyle = GRAY;
        ctx.textAlign = 'left';
        ctx.fillText(row[0], pad, pos.y + 12);
        ctx.font = '13px ' + SANS;
        ctx.fillStyle = INK;
        ctx.fillText(row[1], pad + 86, pos.y + 12);
        pos.y += 22;
      });
    }

    // 顶栏
    ctx.font = '15px ' + SERIF;
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.fillText('午 夜 标 本 馆', pad, pos.y + 14);
    ctx.font = '11px ' + MONO;
    ctx.fillStyle = GRAY;
    ctx.textAlign = 'right';
    ctx.fillText('编号 ' + r.serial, width - pad, pos.y + 14);
    ctx.textAlign = 'left';
    pos.y += 24;

    rule();

    text(sp.name, { size: 28, font: '28px ' + SERIF, lineHeight: 1.5 });
    text(sp.latin, { size: 12, font: 'italic 12px ' + SERIF, color: GRAY, lineHeight: 1.7 });
    if (sp.alias) text('俗名：' + sp.alias, { size: 11, color: GRAY, lineHeight: 1.7 });
    text(sp.verdict, { size: 15, font: '15px ' + SERIF, lineHeight: 1.8 });
    pos.y += 4;

    rule();

    metaRows([
      ['采集地', sp.site],
      ['采集时间', r.time],
      ['馆藏编号', sp.code]
    ]);

    rule();

    text('鉴定意见', { size: 10, font: '10px ' + MONO, color: GRAY, lineHeight: 2 });
    text(sp.finding, { size: 13, lineHeight: 1.95 });
    pos.y += 8;

    text('体征读数', { size: 10, font: '10px ' + MONO, color: GRAY, lineHeight: 2 });

    var barX = pad + 76;
    var barW = width - pad - 76 - 84;

    VITALS.forEach(function (v) {
      var value = r.vitals[v[1]];
      ctx.font = '10.5px ' + MONO;
      ctx.fillStyle = SOFT;
      ctx.textAlign = 'left';
      ctx.fillText(v[0], pad, pos.y + 9);

      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.strokeRect(barX + 0.5, pos.y + 1.5, barW, 7);

      ctx.fillStyle = INK;
      ctx.fillRect(barX + 1.5, pos.y + 2.5, Math.max(0, (barW - 2) * value / 100), 5);

      ctx.fillStyle = INK;
      ctx.textAlign = 'right';
      ctx.fillText(value + '%', width - pad, pos.y + 9);
      ctx.textAlign = 'left';
      pos.y += 18;
    });

    pos.y += 6;
    rule();

    text('处理规范', { size: 10, font: '10px ' + MONO, color: GRAY, lineHeight: 2 });
    text(sp.handling, { size: 13, lineHeight: 1.95 });

    if (r.variant) {
      pos.y += 10;
      var top = pos.y;
      var vfont = '12px ' + SANS;
      var linesA = wrap('特征：' + sp.variant.text, vfont, inner - 24);
      var linesB = wrap('标签加盖：' + sp.variant.tag, vfont, inner - 24);
      var boxH = 30 + linesA.length * 21 + linesB.length * 21 + 6;

      ctx.strokeStyle = RED;
      ctx.lineWidth = 1;
      ctx.strokeRect(pad + 0.5, top + 0.5, inner, boxH);

      pos.y = top + 8;
      ctx.font = '12px ' + SANS;
      ctx.fillStyle = RED;
      ctx.fillText('变异种 · ' + sp.variant.title, pad + 12, pos.y + 12);
      pos.y += 22;

      text('特征：' + sp.variant.text, { size: 12, x: pad + 12, width: inner - 24, lineHeight: 1.75 });
      text('标签加盖：' + sp.variant.tag, { size: 12, x: pad + 12, width: inner - 24, lineHeight: 1.75 });

      pos.y = top + boxH + 6;
    }

    rule();

    metaRows([
      ['同馆好友', sp.friend],
      ['建议存放', sp.storage]
    ]);

    pos.y += 8;
    text(sp.highlight, { size: 13, font: 'italic 13px ' + SERIF, lineHeight: 1.9 });

    pos.y += 8;
    rule();

    ctx.font = '9.5px ' + MONO;
    ctx.fillStyle = GRAY;
    ctx.textAlign = 'left';
    ctx.fillText('写于 ' + r.date, pad, pos.y + 10);
    ctx.textAlign = 'right';
    ctx.fillText('值班记录员 □', width - pad, pos.y + 10);
    ctx.textAlign = 'left';
    pos.y += 24;

    var rhythmLine = D.rhythmLines[r.rhythm + '|' + r.species] || '';
    if (rhythmLine) {
      text(D.rhythms[r.rhythm] + ' · ' + sp.name + '　' + rhythmLine, {
        size: 10, font: '10px ' + MONO, color: GRAY, lineHeight: 1.9
      });
    }

    pos.y += 4;
    text('本馆为虚构设定，所有标签仅供娱乐，不构成任何专业意见。', {
      size: 9, color: GRAY, lineHeight: 1.8
    });

    if (r.variant) {
      ctx.save();
      ctx.translate(width - pad - 62, pad + 104);
      ctx.rotate(-8 * Math.PI / 180);
      ctx.strokeStyle = RED;
      ctx.lineWidth = 2;
      ctx.strokeRect(-58, -24, 116, 48);
      ctx.fillStyle = RED;
      ctx.textAlign = 'center';
      ctx.font = '11px ' + MONO;
      ctx.fillText('个体变异', 0, -2);
      ctx.font = '8px ' + MONO;
      ctx.fillText('建议单独存放', 0, 12);
      ctx.restore();
      ctx.textAlign = 'left';
    }

    return pos.y + pad - 10;
  }

  function triggerDownload(href, filename) {
    var a = document.createElement('a');
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function saveLabel() {
    if (!state.result) return;
    var canvas = buildLabelCanvas(state.result);
    var filename = '午夜标本馆-' + D.species[state.result.species].name + '.png';

    function fallback() {
      triggerDownload(canvas.toDataURL('image/png'), filename);
    }

    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob(function (blob) {
        if (!blob) { fallback(); return; }
        var url = URL.createObjectURL(blob);
        triggerDownload(url, filename);
        setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      }, 'image/png');
    } else {
      fallback();
    }
  }

  // ---------- 绑定 ----------

  document.getElementById('startBtn').addEventListener('click', start);
  document.getElementById('quitBtn').addEventListener('click', function () { show('intro'); });
  document.getElementById('againBtn').addEventListener('click', start);
  document.getElementById('saveBtn').addEventListener('click', saveLabel);

  bindEgg(document.getElementById('museumTitle'));

  show('intro');
})();
