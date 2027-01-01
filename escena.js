(function (w, d) {
  'use strict';
  var cfg = w.GenkaiConfig, themes = cfg.escenas;
  var key = 'genkai_ultimo_fondo', previous = '', choices = [], forced, i;
  var param = /[?&]tema=(hashirama|tobirama|madara)(?:&|$)/.exec(location.search);
  var wanted = param ? param[1] : cfg.personaje;
  try { previous = localStorage.getItem(key); } catch (e) {}
  for (i = 0; i < themes.length; i++) {
    if (themes[i].id === wanted) forced = themes[i];
    if (themes[i].id !== previous && previous !== 'carga' + (i + 1) + '.png') choices.push(themes[i]);
  }
  if (!choices.length) choices = themes;
  var theme = forced || choices[Math.floor(Math.random() * choices.length)];
  if (!param) {
    try { localStorage.setItem(key, theme.id); } catch (e) {}
  }
  d.body.classList.add(theme.id);
  var hero = d.getElementById('illustration');
  hero.onerror = function () { hero.style.display = 'none'; };
  hero.src = './tinta/' + theme.id + '.webp';
  d.getElementById('quote').textContent = theme.frase;
  d.getElementById('author').textContent = theme.autor;

  var tip = d.getElementById('tip'), current = 0;
  if (cfg.consejos.length) {
    tip.textContent = cfg.consejos[0];
    if (cfg.consejos.length > 1 && cfg.segundosPorConsejo > 0) {
      w.setInterval(function () {
        if (d.hidden || d.body.classList.contains('done')) return;
        tip.style.opacity = '0';
        w.setTimeout(function () {
          current = (current + 1) % cfg.consejos.length;
          tip.textContent = cfg.consejos[current];
          tip.style.opacity = '1';
        }, 310);
      }, Math.max(5000, cfg.segundosPorConsejo * 1000));
    }
  } else tip.parentNode.style.display = 'none';

  // La tinta y las siluetas se dibujan una sola vez. Sin bucle de renderizado.
  var seed = 121;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  var wind = d.getElementById('wind');
  for (i = 0; i < 13; i++) {
    var particle = d.createElement('i');
    particle.style.cssText = 'top:' + (5 + random() * 64) + '%;left:' + (32 + random() * 67) +
      '%;animation-duration:' + (8 + random() * 7) + 's;animation-delay:-' + (random() * 10) + 's';
    wind.appendChild(particle);
  }
  var canvas = d.getElementById('landscape'), ctx = canvas.getContext('2d');
  if (!ctx) return;
  var tint = {hashirama:'92,233,205',tobirama:'87,174,245',madara:'234,94,121'}[theme.id];
  function tone(a) { return 'rgba(' + tint + ',' + a + ')'; }
  function pine(x,y,h) {
    ctx.moveTo(x,y-h);
    for (var k=1; k<10; k++) {
      ctx.lineTo(x-h*k*.016,y-h*(1-k*.108));
      ctx.lineTo(x-h*k*.006,y-h*(1-k*.10));
    }
    ctx.lineTo(x,y+2);
    for (k=9; k>0; k--) {
      ctx.lineTo(x+h*k*.006,y-h*(1-k*.1));
      ctx.lineTo(x+h*k*.017,y-h*(1-k*.108));
    }
    ctx.closePath();
  }
  function ridge(points, alpha, trees) {
    var coords = [], y, noise=0;
    ctx.fillStyle = 'rgba(2,10,19,' + alpha + ')';
    ctx.beginPath();
    ctx.moveTo(0,900);
    for (var x=0; x<1600; x+=3) {
      var j=Math.floor(x/100);
      noise = (noise + (random()-.5)*6)*.92;
      y=points[j]+(points[j+1]-points[j])*(x%100)/100+noise;
      ctx.lineTo(x,y);
      if (trees && random()>.31) coords.push([x,y+3,trees*(.3+random()*.85)]);
    }
    ctx.lineTo(1600,900);ctx.closePath();ctx.fill();
    ctx.beginPath();
    for (j=0;j<coords.length;j++) pine(coords[j][0],coords[j][1],coords[j][2]);
    ctx.fill();
  }
  function mist(x,y,r,h,a) {
    ctx.save();
    ctx.translate(x,y);ctx.scale(1,h/r);
    var glow=ctx.createRadialGradient(0,0,0,0,0,r);
    glow.addColorStop(0,tone(a));glow.addColorStop(1,tone(0));
    ctx.fillStyle=glow;ctx.fillRect(-r,-r,2*r,2*r);
    ctx.restore();
  }
  function gate(x,y) {
    ctx.save();ctx.translate(x,y);
    ctx.fillStyle='#05121c';
    ctx.beginPath();
    ctx.moveTo(-60,-86);ctx.quadraticCurveTo(0,-73,60,-86);
    ctx.lineTo(58,-80);ctx.quadraticCurveTo(0,-65,-58,-80);ctx.fill();
    ctx.fillRect(-44,-61,88,4);ctx.fillRect(-4,-73,8,12);
    for (var k=-1;k<=1;k+=2) {
      ctx.fillRect(k*32-3,-77,6,83);ctx.fillRect(k*32-5,-9,10,16);
    }
    ctx.beginPath();ctx.moveTo(-32,-56);ctx.quadraticCurveTo(0,-38,32,-56);
    ctx.strokeStyle='#05121c';ctx.lineWidth=1.65;ctx.stroke();
    for(k=-2;k<=2;k++) ctx.fillRect(k*11-1,-47-k*k,2,5);
    ctx.restore();
  }
  function draw() {
    seed = 344;
    canvas.width=Math.min(2200, w.innerWidth);
    canvas.height=Math.min(1250, w.innerHeight);
    ctx.setTransform(canvas.width/1600,0,0,canvas.height/900,0,0);
    mist(655,563,490,287,.27);
    ridge([486,437,508,491,473,452,391,430,304,255,315,360,423,431,410,482,388],.24,0);
    mist(592,532,345,60,.105);
    ridge([408,489,550,567,543,516,474,505,398,445,385,473,572,528,429,558,540],.4,12);
    mist(647,592,326,134,.25);
    ridge([635,591,539,577,614,564,548,603,540,506,481,502,623,541,533,581,587],.48,22);
    mist(622,628,422,85,.32);
    if (w.innerWidth / w.innerHeight > 1.2) gate(641,626);
    ridge([544,605,646,704,693,670,631,622,605,590,578,597,666,571,642,570,521],.85,21);
    mist(397,681,407,64,.16);
    ridge([544,615,676,708,757,724,691,666,647,692,600,664,686,640,699,603,594],.93,54);
    // Grano de tinta en el borde del personaje.
    for(var n=0;n<280;n++) {
      var py=random()*790, px=728+(690-py)*.26+(random()-.5)*215;
      ctx.fillStyle=random()<.62?'rgba(0,6,13,.68)':tone(random()*.68);
      ctx.beginPath();ctx.arc(px,py,.32+Math.pow(random(),8)*3.9,0,Math.PI*2);ctx.fill();
    }
  }
  draw();
  var timeout;
  w.addEventListener('resize', function () {w.clearTimeout(timeout);timeout=w.setTimeout(draw,160);});
}(window,document));
