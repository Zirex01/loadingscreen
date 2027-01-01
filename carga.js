// Los avisos de Garry's Mod pueden llegar antes de que se dibuje la página.
// El porcentaje pondera etapas. El contador, en cambio, muestra archivos reales.
(function (w, d) {
  'use strict';
  var ui, total = null, remaining = null, workshopDone = false, finished = false;
  var value = 0, label = 'Conectando al servidor', count = '';

  function render() {
    if (!ui) return;
    if (ui.label.textContent !== label) ui.label.textContent = label;
    if (ui.count.textContent !== count) ui.count.textContent = count;
    if (ui.value === value) return;
    ui.value = value;
    ui.number.textContent = String(value);
    ui.track.className = value < 4 ? 'empty' : '';
    ui.track.setAttribute('aria-valuenow', value);
    ui.fill.style.width = value + '%';
    if (finished) {
      d.body.classList.add('done');
      d.getElementById('wind').className = 'paused';
    }
  }
  function announce(next, text, detail) {
    if (finished) return;
    value = Math.max(value, Math.min(100, Math.floor(next)));
    if (value === 100) finished = true;
    if (text) label = text;
    count = detail || '';
    render();
  }
  function number(n) {
    return /^\d+$/.test(String(n)) && +n <= 2147483647 ? +n : null;
  }
  function files() {
    if (!total || remaining === null || remaining > total || value >= 80) return;
    var complete = total - remaining;
    if (complete === 0 && value < 45) return;
    announce(45 + 32 * complete / total,
      remaining === 0 ? 'Archivos del servidor recibidos' : 'Descargando archivos del servidor',
      complete + ' / ' + total);
  }
  w.GameDetails = function (servername, serverurl, mapname, maxplayers, steamid, gamemode, volume, language) {
    if (!value) announce(2, 'Conectando al servidor');
  };
  w.SetFilesTotal = function (n) {
    var valid = number(n);
    if (valid !== null) { total = valid; files(); }
  };
  w.SetFilesNeeded = function (n) {
    var valid = number(n);
    if (valid !== null) { remaining = valid; files(); }
  };
  w.DownloadingFile = function (path) {
    var file = String(path || '').split(/[?#]/)[0].split(/[\\/]/).pop();
    if (file && value < 80) announce(Math.max(4, value), 'Descargando ' + file, count);
  };

  var phases = {
    'retrieving server info': [3, 'Obteniendo información del servidor'],
    'sending client info': [78, 'Enviando datos del jugador'],
    'client info sent': [80, 'Datos del jugador enviados'],
    'mounting addons': [42, 'Preparando complementos'],
    'workshop complete': [45, 'Contenido de Workshop listo'],
    'receiving client info': [80, 'Recibiendo datos del jugador'],
    'receiving server info': [3, 'Recibiendo datos del servidor'],
    'received all lua files we needed': [93, 'Scripts recibidos'],
    'starting lua': [95, 'Iniciando scripts'],
    'lua started': [98, 'Preparando la partida'],
    'fully connected': [99, 'Entrando en la aldea'],
    'ready to play': [100, '¡Listo para jugar!']
  };
  w.SetStatusChanged = function (status) {
    var line = String(status || '').trim(), key = line.toLowerCase().replace(/[\s!.…]+$/, '');
    if (finished || !key) return;
    if (key === 'workshop complete') workshopDone = true;
    if (Object.prototype.hasOwnProperty.call(phases, key)) {
      announce(phases[key][0], phases[key][1]);
      return;
    }
    var workshop = /^(\d+)\s*\/\s*(\d+)\b/.exec(line);
    var pair = workshop || /^downloaded\s+(\d+)\s+of\s+(\d+)\b/i.exec(line);
    if (pair) {
      var n = number(pair[1]), all = number(pair[2]);
      if (!all || n === null || n > all) return;
      var ws = workshop && !workshopDone && value < 45;
      var start = ws ? 4 : workshop ? 45 : 80;
      var span = ws ? 37 : workshop ? 32 : 12;
      // n/m anuncia el elemento en curso. Downloaded n of m ya lo completó.
      var fraction = Math.max(0, n - (workshop ? 1 : 0)) / all;
      announce(start + span * fraction, ws ? 'Descargando contenido de Workshop' :
        workshop ? 'Descargando archivos del servidor' : 'Descargando scripts', n + ' / ' + all);
      return;
    }
    announce(value, line);
  };
  function bind() {
    ui = {
      track: d.getElementById('loading'), fill: d.getElementById('progress'),
      number: d.getElementById('number'), label: d.getElementById('status-left'),
      count: d.getElementById('count')
    };
    render();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind);
  else bind();
}(window, document));
