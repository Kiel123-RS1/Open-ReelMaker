// Clay on a table top, moved by hand twelve times a second. Nothing is quite where it was in the last picture.
export default {
  name: 'clay',
  title: 'Clay stop motion',
  about: 'Little clay people on a clay set, moved by hand one picture at a time. Warm, clumsy, funny. Good in story shots.',
  goodFor: ['kids', 'comedy', 'storytelling', 'food', 'animation', 'explainers'],
  aka: ['clay', 'claymation', 'stop motion'],
  story: true,
  captionAt: { y: 1500, size: 0.7 },
  step: 12,
  alwaysCaption: true,
  music: 'toybox',
  voiceStyle: 'friend',
  sounds: { scene: 'pop', number: 'boing', total: 'boing', yes: 'pop', picture: 'pop', item: 'pop', no: 'pop' },
  pen: { pen: 'clay', step: 12, hold: true, boil: 3 },
  draw(s, K) {
    const { x } = s,
      n = Math.floor(s.time * 12);
    K.drawStory(s, this.pen, {
      font: 'LilitaOne',
      ink: '#4a2436',
      hot: '#d1442f',
      title: '#2c7d74',
      small: '#2c7d74',
      amount: '#2c7d74',
      yes: '#2c7d74',
      wobble: 0.008,
      card(q, a, st) {
        // a slab of rolled clay
        const r = K.rng('slab' + (n % 3));
        q.save();
        K.shadow(q, 'rgba(40,16,30,.5)', 34, 10, 22);
        q.fillStyle = '#f3dfb6';
        K.sheet(q, a.x, a.y, a.w, a.h, r, { rough: 7, step: 60 });
        q.fill();
        K.noShadow(q);
        const g = q.createLinearGradient(a.x, a.y, a.x + a.w, a.y + a.h);
        g.addColorStop(0, 'rgba(255,255,255,.5)');
        g.addColorStop(0.5, 'rgba(255,255,255,0)');
        g.addColorStop(1, 'rgba(120,60,40,.35)');
        q.fillStyle = g;
        q.fill();
        q.restore();
      },
    });
    // the lamp is a tiny bit brighter or darker in each picture, as it is when you shoot by hand
    x.fillStyle = `rgba(255,236,200,${(K.rng('lamp' + n)() * 0.05).toFixed(3)})`;
    x.fillRect(0, 0, s.W, s.H);
    x.save();
    x.globalCompositeOperation = 'soft-light';
    x.drawImage(
      s.keep('tooth', () => K.noise(K.W, K.H, 'tooth', { alpha: 120, scale: 3 })),
      0,
      0,
    );
    x.restore();
    K.drawCaption(s, {
      font: 'LilitaOne',
      max: 88,
      y: 1500,
      w: 880,
      lines: 2,
      h: 200,
      color: '#fff6e2',
      hot: '#ffcf4a',
      outline: '#4a2436',
      outlineWidth: 22,
      rotate: ((n % 3) - 1) * 0.003,
    });
  },
};
