// Döner oyunundaki insan modeli (index.html'den alındı). donerInsani(tisort, pantolon, ten, sac, secenek)
const donerInsani = (() => {
const TAU = Math.PI * 2;
const pick = a => a[(Math.random() * a.length) | 0];
const MCACHE = {};
const M = c => MCACHE[c] || (MCACHE[c] = new THREE.MeshLambertMaterial({color: c, side: THREE.DoubleSide}));
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const addTo = (ana, geo, mal, x, y, z) => { const m = new THREE.Mesh(geo, mal); m.position.set(x, y, z); ana.add(m); return m; };
const addBlob = () => {};
/* ================= Birleşik renkli parça yapıcı ================= */
// Küçük parçaları köşe renkleriyle tek geometride toplar: detay artar, çizim sayısı azalır.
const KARMA_M = new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide});
const PENCERE_M = new THREE.MeshLambertMaterial({color: 0x86b4cf, emissive: 0x14222c}); // bina camı: gece içeride ışık yanar
const RENK_O = new THREE.Color();
const ton = (c, f) => { const r = RENK_O.copy(M(c).color); return [Math.min(1, r.r * f), Math.min(1, r.g * f), Math.min(1, r.b * f)]; };
const BIRIM = {kutu: B(1, 1, 1)}; // ölçeklenerek tekrar kullanılan birim şekiller
function karma(){
  const poz = [], nor = [], ren = [], o = new THREE.Object3D(), nm = new THREE.Matrix3(), K = {};
  const rgb = c => Array.isArray(c) ? c : ton(c, 1);
  const nokta = (p, n, c) => { poz.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); ren.push(c[0], c[1], c[2]); };
  K.ekle = (renk, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix();
    const p = geo.attributes.position.array, n = geo.attributes.normal.array, ix = geo.index && geo.index.array, c = rgb(renk), e = o.matrix.elements, q = nm.getNormalMatrix(o.matrix).elements;
    for(let t = 0, son = ix ? ix.length : p.length / 3; t < son; t++){
      const i = (ix ? ix[t] : t) * 3, x = p[i], y = p[i+1], z = p[i+2], a = n[i], b = n[i+1], d = n[i+2];
      poz.push(e[0]*x + e[4]*y + e[8]*z + e[12], e[1]*x + e[5]*y + e[9]*z + e[13], e[2]*x + e[6]*y + e[10]*z + e[14]);
      const X = q[0]*a + q[3]*b + q[6]*d, Y = q[1]*a + q[4]*b + q[7]*d, Z = q[2]*a + q[5]*b + q[8]*d, u = Math.sqrt(X*X + Y*Y + Z*Z) || 1;
      nor.push(X / u, Y / u, Z / u); ren.push(c[0], c[1], c[2]);
    }
    return K;
  };
  K.kutu = (renk, w, h, d, x, y, z, rx, ry, rz) => K.ekle(renk, BIRIM.kutu, x, y, z, rx, ry, rz, w, h, d);
  K.kutu2 = (renk, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => { K.kutu(renk, w, h, d, x, y, z, rx, ry, rz); K.kutu(renk, w, h, d, -x, y, z, rx, -ry, -rz); };
  K.kure = (renk, rx, ry, rz, x, y, z, s1 = 8, s2 = 6) => K.ekle(renk, BIRIM['k' + s1 + s2] || (BIRIM['k' + s1 + s2] = new THREE.SphereGeometry(1, s1, s2)), x, y, z, 0, 0, 0, rx, ry, rz);
  K.sil = (renk, r1, r2, h, x, y, z, rx, ry, rz, seg = 8) => K.ekle(renk, new THREE.CylinderGeometry(r1, r2, h, seg), x, y, z, rx, ry, rz);
  // a noktasından b noktasına uzuv / boru
  K.uzuv = (renk, a, b, r1, r2, seg = 8, top = true) => {
    const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = new THREE.Vector3().subVectors(Bv, A), L = d.length();
    const g = new THREE.CylinderGeometry(r2, r1, L, seg, 1, false);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())));
    K.ekle(renk, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    if(top) K.kure(renk, r2, r2, r2, b[0], b[1], b[2], seg, 4);
  };
  // üst üste halkalardan örülen gövde; halka: [y, rx, rz, cz, renk (üstteki banda), cx], alttan üste
  K.halkalar = (h, seg = 10, us = 2.3, kapak = true) => {
    const e = 2 / us, G = h.map(r => { const s = []; for(let i = 0; i < seg; i++){ const t = i / seg * TAU, c = Math.cos(t), n = Math.sin(t); s.push([(r[5] || 0) + r[1] * Math.sign(c) * Math.pow(Math.abs(c), e), r[0], (r[3] || 0) + r[2] * Math.sign(n) * Math.pow(Math.abs(n), e)]); } return s; });
    K.izgara(G, h.map(r => r[4]), true);
    if(kapak) [[0, -1], [h.length - 1, 1]].forEach(([j, y]) => { let c = h[0][4]; for(let q = 0; q <= j; q++) if(h[q][4] !== undefined) c = h[q][4]; c = rgb(c); const m = [h[j][5] || 0, h[j][0], h[j][3] || 0]; for(let i = 0; i < seg; i++){ nokta(m, [0, y, 0], c); nokta(G[j][i], [0, y, 0], c); nokta(G[j][(i + 1) % seg], [0, y, 0], c); } });
  };
  K.izgara = (G, renkler, kapali) => {
    const J = G.length, I = G[0].length, N = G.map(r => r.map(() => [0, 0, 0])), son = kapali ? I : I - 1;
    for(let j = 0; j + 1 < J; j++) for(let i = 0; i < son; i++){
      const k = (i + 1) % I, a = G[j][i], b = G[j+1][i], c = G[j][k], d = G[j+1][k];
      const u = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], v = [c[0] - b[0], c[1] - b[1], c[2] - b[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      [N[j][i], N[j+1][i], N[j][k], N[j+1][k]].forEach(q => { q[0] += n[0]; q[1] += n[1]; q[2] += n[2]; });
    }
    N.forEach(r => r.forEach(q => { const l = Math.hypot(q[0], q[1], q[2]) || 1; q[0] /= l; q[1] /= l; q[2] /= l; }));
    let c = [1, 1, 1];
    for(let j = 0; j + 1 < J; j++){
      if(renkler[j] !== undefined) c = rgb(renkler[j]);
      for(let i = 0; i < son; i++){
        const k = (i + 1) % I;
        nokta(G[j][i], N[j][i], c); nokta(G[j+1][i], N[j+1][i], c); nokta(G[j][k], N[j][k], c);
        nokta(G[j][k], N[j][k], c); nokta(G[j+1][i], N[j+1][i], c); nokta(G[j+1][k], N[j+1][k], c);
      }
    }
  };
  K.bitir = () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(poz), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(ren), 3));
    return g;
  };
  return K;
}

/* ================= İnsan ve araç şablonları ================= */
const SHIRTS = ['#e74c3c','#3498db','#2ecc71','#f1c40f','#9b59b6','#ecf0f1','#34495e'];
const PANTS = ['#2c3e50','#4b3b2a','#1f2a44','#555555'];
const SKINS = ['#f1c27d','#c68642','#8d5524','#ffdbac'];
const HAIRS = ['#1b1b1b','#4a2c17','#c9a227'];
// yürürken ayak yerde kalsın ve bacak hafifçe diz kırma/adım hissi versin
function legPose(leg, a){
  if(!leg) return;
  leg.rotation.x = a;
  leg.position.y = 0.85 * Math.cos(a) + Math.max(0, -a) * 0.035;
}
// vücut ölçüleri: [y, yarı genişlik, yarı derinlik, z kayması]
const VUCUT = [[0.80, 0.165, 0.122, 0], [0.87, 0.2, 0.14, -0.004], [0.95, 0.198, 0.134, 0], [1.08, 0.194, 0.126, 0.003], [1.25, 0.215, 0.136, 0.006], [1.40, 0.235, 0.145, 0.006], [1.50, 0.238, 0.134, 0], [1.565, 0.205, 0.11, -0.005], [1.615, 0.13, 0.09, -0.008], [1.655, 0.085, 0.082, -0.008]];
const VUCUT_K = [[0.80, 0.17, 0.125, 0], [0.87, 0.205, 0.145, -0.008], [0.95, 0.188, 0.13, -0.002], [1.08, 0.158, 0.11, 0.003], [1.25, 0.178, 0.128, 0.012], [1.36, 0.198, 0.152, 0.02], [1.48, 0.198, 0.124, 0.002], [1.555, 0.168, 0.1, -0.005], [1.61, 0.11, 0.082, -0.008], [1.655, 0.078, 0.076, -0.008]];
const KAFA = [[1.685, 0.05, 0.05, 0.045], [1.708, 0.095, 0.095, 0.035], [1.755, 0.134, 0.14, 0.02], [1.82, 0.154, 0.165, 0.008], [1.88, 0.164, 0.177, 0], [1.95, 0.162, 0.177, -0.004], [2.01, 0.138, 0.154, -0.006], [2.045, 0.097, 0.11, -0.006], [2.065, 0.045, 0.05, -0.006]];
const kesitAl = (T, y) => { // tabloda y yüksekliğindeki [rx, rz, cz]
  let i = 1; while(i < T.length - 1 && T[i][0] < y) i++;
  const f = Math.min(1, Math.max(0, (y - T[i-1][0]) / (T[i][0] - T[i-1][0])));
  return [1, 2, 3].map(k => T[i-1][k] + (T[i][k] - T[i-1][k]) * f);
};
const onYuz = (T, x, y, us = 2.3) => { const [rx, rz, cz] = kesitAl(T, y); return cz + rz * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / rx), us)), 1 / us); };
// gövdenin önüne oturan kumaş parçası (düğme şeridi, kravat, yaka, cep, önlük)
function onParca(K, T, renk, y1, y2, sol, sag, kal = 0.006, ny = 4, nx = 3){
  const f = v => typeof v === 'function' ? v : () => v, A = f(sol), C = f(sag), G = [];
  for(let j = 0; j <= ny; j++){ const y = y1 + (y2 - y1) * j / ny, r = []; for(let i = 0; i <= nx; i++){ const x = C(y) + (A(y) - C(y)) * i / nx; r.push([x, y, onYuz(T, x, y) + kal]); } G.push(r); }
  K.izgara(G, [renk], false);
}
// saç: kafanın üstünden aşağı inen kabuk; alt sınır yüzde yüksek, ensede alçak
function sacYap(K, renk, s){
  const o = Object.assign({on: 1.985, yan: 1.865, kulak: 1.9, arka: 1.75, tepe: 0.03, hacim: 0.014, onHacim: 0.012}, s), uzunS = o.arka < 1.73, n = 14, sat = [0, 0, 0.3, 0.55, 0.76, 0.91, 1], ust = 2.065 + o.tepe, G = [];
  const alt = z => z > 0.62 ? o.on : z > 0.3 ? o.on + (o.yan - o.on) * (0.62 - z) / 0.32 : z > -0.12 ? o.yan + (o.kulak - o.yan) * (0.3 - z) / 0.42 : z > -0.5 ? o.kulak + (o.arka - o.kulak) * (-0.12 - z) / 0.38 : o.arka;
  sat.forEach((t, j) => {
    const r = [];
    for(let i = 0; i < n; i++){
      const a = i / n * TAU, z = Math.sin(a), y0 = alt(z), y = y0 + (ust - y0) * t;
      const yk = y > 1.95 ? 1.95 + (y - 1.95) * 0.115 / (ust - 1.95) : Math.max(uzunS ? 1.87 : 1.79, y), [rx, rz, cz] = kesitAl(KAFA, yk);
      const h = j === 0 ? -0.012 : o.hacim + (z > 0 ? o.onHacim * z : 0) - (y < 1.8 ? (1.8 - y) * 0.12 : 0), son = t === 1 ? 0.15 : 1;
      r.push([Math.cos(a) * (rx + h) * son, y, cz + z * (rz + h) * son]);
    }
    G.push(r);
  });
  K.izgara(G, [ton(renk, 0.7), renk], true);
}
const SAC_TIP = {
  kisa: {}, dalgali: {tepe: 0.05, hacim: 0.024, onHacim: 0.02, on: 1.975}, asker: {tepe: 0.014, hacim: 0.011, onHacim: 0, on: 1.99, arka: 1.8, yan: 1.89},
  uzun: {on: 1.99, yan: 1.6, kulak: 1.56, arka: 1.47, tepe: 0.034, hacim: 0.02}, kut: {on: 1.95, yan: 1.74, kulak: 1.73, arka: 1.72, tepe: 0.034, hacim: 0.022}, topuz: {on: 1.99, arka: 1.8, tepe: 0.02}
};
const INSAN_CACHE = {};
const GOZ_RENK = [0x3b2412, 0x4a3018, 0x2f5d50, 0x35618f];
// o: {tip: gomlek|tisort|ceket|takim|kapson|elbise|doktor, sac, kadin, sakal, gozluk, kolye, sapka, renk2, kravat, uzunKol, cizme}
function insanGeo(shirt, pants, skin, hair, o){
  const key = [shirt, pants, skin, hair, JSON.stringify(o)].join('|');
  if(INSAN_CACHE[key]) return INSAN_CACHE[key];
  const T = o.kadin ? VUCUT_K : VUCUT, tip = o.tip || 'gomlek', dis = tip === 'ceket' || tip === 'takim' || tip === 'doktor', K = karma();
  const ic = dis ? (o.renk2 || 0xf4f4f5) : shirt, koyu = ton(shirt, 0.78), acik = ton(shirt, 1.18);
  // gövde ve pantolon beli
  K.halkalar(T.map((r, i) => [...r.slice(0, 4), i === 0 ? pants : i === 2 ? ic : tip === 'tisort' && o.cizgi && i === 4 ? o.cizgi : tip === 'tisort' && o.cizgi && i === 5 ? ic : undefined]), 12);
  if(tip !== 'elbise'){
    const [rx, rz, cz] = kesitAl(T, 0.94);
    K.halkalar([[0.915, rx + 0.006, rz + 0.006, cz, 0x1c1917], [0.955, rx + 0.006, rz + 0.006, cz]], 12, 2.3, false);
    K.kutu(0xd9a93a, 0.05, 0.036, 0.012, 0, 0.935, onYuz(T, 0, 0.935) + 0.01);
  }
  if(tip === 'gomlek'){
    onParca(K, T, acik, 0.96, 1.6, -0.017, 0.017);
    [1.05, 1.18, 1.31, 1.44].forEach(y => K.kutu(0xf5f5f4, 0.014, 0.014, 0.008, 0, y, onYuz(T, 0, y) + 0.009));
    onParca(K, T, koyu, 1.32, 1.42, 0.06, 0.145, 0.006, 2, 2);
    K.kutu2(acik, 0.075, 0.045, 0.014, 0.048, 1.632, 0.082, -0.5, 0.35, 0.5);
  } else if(tip === 'tisort'){
    K.halkalar([[1.622, 0.112, 0.094, -0.006, koyu], [1.652, 0.09, 0.086, -0.006]], 12, 2.3, false);
  } else if(tip === 'kapson'){
    onParca(K, T, koyu, 1.0, 1.15, y => -0.075 - (1.15 - y) * 0.35, y => 0.075 + (1.15 - y) * 0.35, 0.012);
    K.halkalar([[1.56, 0.15, 0.125, -0.03, koyu], [1.62, 0.158, 0.14, -0.045, shirt], [1.69, 0.13, 0.12, -0.055], [1.7, 0.1, 0.09, -0.04]], 12, 2.1, false);
    [-0.035, 0.035].forEach(x => K.kutu(0xf5f5f4, 0.008, 0.13, 0.008, x, 1.5, onYuz(T, x, 1.5) + 0.01));
    K.halkalar([[0.93, kesitAl(T, 0.95)[0] + 0.012, kesitAl(T, 0.95)[1] + 0.012, 0, koyu], [0.985, kesitAl(T, 0.98)[0] + 0.01, kesitAl(T, 0.98)[1] + 0.01, 0]], 12, 2.3, false);
  } else if(tip === 'elbise'){
    K.halkalar([[0.5, 0.27, 0.235, 0, koyu], [0.53, 0.262, 0.225, 0, shirt], [0.75, 0.232, 0.18, 0], [0.93, kesitAl(T, 0.93)[0] + 0.012, kesitAl(T, 0.93)[1] + 0.012, 0], [1.0, kesitAl(T, 1.0)[0] + 0.004, kesitAl(T, 1.0)[1] + 0.004, 0]], 12, 2.1, false);
    K.halkalar([[0.985, kesitAl(T, 1)[0] + 0.012, kesitAl(T, 1)[1] + 0.012, 0, o.renk2 || 0xf8fafc], [1.03, kesitAl(T, 1.03)[0] + 0.012, kesitAl(T, 1.03)[1] + 0.012, 0]], 12, 2.3, false);
  }
  if(dis){ // ceket kabuğu: önü açık, V yaka
    const kal = o.kadin ? 0.024 : 0.016, altY = tip === 'doktor' ? 0.52 : 0.8, D = [], n = 14;
    [altY, ...(tip === 'doktor' ? [0.7] : []), 0.87, 1.0, 1.15, 1.3, 1.42, 1.51, 1.57, 1.615].forEach(y => {
      const [rx, rz, cz] = kesitAl(T, Math.max(0.87, y)), ek = kal + (y < 0.87 ? (0.87 - y) * 0.12 : 0), v = y > 1.18 ? 0.012 + (y - 1.18) * (tip === 'takim' ? 0.2 : 0.24) : tip === 'takim' ? -0.006 : 0.03 + (1.18 - y) * 0.03, a0 = Math.asin(Math.min(0.99, v / (rx + ek))), r = [];
      for(let i = 0; i <= n; i++){ const a = Math.PI / 2 + a0 + (TAU - 2 * a0) * i / n, c = Math.cos(a), s = Math.sin(a), e = 2 / 2.3; r.push([(rx + ek) * Math.sign(c) * Math.pow(Math.abs(c), i % n ? e : 1), y, cz + (rz + ek) * Math.sign(s) * Math.pow(Math.abs(s), e)]); }
      D.push(r);
    });
    K.izgara(D, [shirt], false);
    const vy = y => 0.012 + (y - 1.18) * 0.2;
    [1, -1].forEach(s => onParca(K, T, tip === 'doktor' ? ton(shirt, 0.9) : ton(shirt, 1.45), 1.2, 1.585, y => s > 0 ? vy(y) : -vy(y) - 0.05 * Math.sin((y - 1.18) / 0.43 * 2.6), y => s > 0 ? vy(y) + 0.05 * Math.sin((y - 1.18) / 0.43 * 2.6) : -vy(y), kal + 0.008, 5, 1));
    if(tip === 'takim'){ onParca(K, T, o.kravat || 0xb91c1c, 1.16, 1.58, y => -0.012 - (1.58 - y) * 0.045, y => 0.012 + (1.58 - y) * 0.045, 0.009, 4, 1); K.kutu(0x1c1917, 0.016, 0.016, 0.01, 0, 1.1, onYuz(T, 0, 1.1) + 0.022); onParca(K, T, 0xffffff, 1.36, 1.385, 0.09, 0.15, 0.022, 1, 2); }
    if(tip === 'doktor'){ // stetoskop ve cepler
      [1, -1].forEach(s => K.uzuv(0x1f2937, [s * 0.075, 1.62, 0.07], [s * 0.05, 1.36, onYuz(T, 0.05, 1.36) + 0.03], 0.009, 0.009, 5)); K.sil(0xcbd5e1, 0.022, 0.022, 0.012, 0.05, 1.34, onYuz(T, 0.05, 1.34) + 0.035, Math.PI / 2);
      K.kutu2(ton(shirt, 0.88), 0.09, 0.012, 0.012, 0.125, 0.93, 0.135, 0, 0.45);
    } else K.kutu2(ton(shirt, 0.7), 0.085, 0.01, 0.01, 0.125, 1.0, 0.128, 0, 0.45);
  }
  if(o.kolye) K.halkalar([[1.6, 0.115, 0.108, 0.004, 0xeab308], [1.612, 0.112, 0.104, 0]], 12, 2.2, false);
  // boyun ve kafa
  K.halkalar([[1.58, 0.078, 0.078, -0.01, ton(skin, 0.9)], [1.66, 0.066, 0.068, -0.008], [1.75, 0.068, 0.072, -0.004]], 10, 2, false);
  K.halkalar(KAFA.map((r, i) => i ? r : [...r, skin]), 12, 2.15);
  if(o.sac !== 'uzun' && o.sac !== 'kut') [1, -1].forEach(s => { K.kure(skin, 0.018, 0.037, 0.026, s * 0.166, 1.865, -0.008, 6, 5); K.kure(ton(skin, 0.75), 0.01, 0.02, 0.014, s * 0.178, 1.867, 0, 5, 4); });
  // yüz
  const gz = GOZ_RENK[(String(shirt).charCodeAt(1) + String(skin).charCodeAt(1)) % 4], kz = (x, y) => onYuz(KAFA, x, y, 2.15), kas = o.kadin ? ton(hair, 0.8) : hair;
  [1, -1].forEach(s => {
    const x = s * 0.062, z = kz(0.062, 1.885);
    K.kure(0xffffff, 0.031, 0.02, 0.014, x, 1.885, z - 0.005, 8, 5);
    K.sil(gz, 0.0145, 0.0145, 0.006, x, 1.885, z + 0.0085, Math.PI / 2); K.sil(0x0a0a0a, 0.0075, 0.0075, 0.007, x, 1.885, z + 0.0095, Math.PI / 2, 0, 0, 6);
    K.kutu(0xffffff, 0.005, 0.005, 0.004, x + 0.005, 1.891, z + 0.013);
    K.kutu(o.kadin ? 0x17120f : ton(skin, 0.62), 0.062, o.kadin ? 0.009 : 0.007, 0.014, x, 1.9055, z + 0.004, 0, s * 0.25, 0);
    K.kutu(kas, 0.066, o.kadin ? 0.01 : 0.016, 0.014, x, 1.932, z + 0.004, 0, s * 0.3, s * -0.1);
    K.kure(ton(skin, 0.93), 0.012, 0.011, 0.012, s * 0.014, 1.832, kz(0, 1.832) + 0.008, 6, 4);
  });
  K.kure(ton(skin, 1.04), 0.015, 0.04, 0.02, 0, 1.862, kz(0, 1.862) + 0.004, 6, 5); K.kure(ton(skin, 1.02), 0.019, 0.016, 0.018, 0, 1.838, kz(0, 1.838) + 0.014, 6, 5);
  const dudak = o.kadin ? 0xb83a4b : ton(skin, 0.68);
  K.kutu(dudak, 0.034, 0.012, 0.012, 0, 1.783, kz(0, 1.783) + 0.002); K.kutu2(dudak, 0.026, 0.009, 0.012, 0.026, 1.786, kz(0.026, 1.786) + 0.001, 0, 0.2, 0.28);
  if(o.sakal){
    const G = [], n = 12; // çene boyunca sakal
    [0, 0, 0.5, 1, 1].forEach((t, j) => { const r = []; for(let i = 0; i <= n; i++){ const a = -0.12 + (Math.PI + 0.24) * i / n, z = Math.sin(a), ust = z > 0.86 ? 1.768 : 1.768 + (0.86 - z) * 0.12, y = 1.688 + (ust - 1.688) * t, [rx, rz, cz] = kesitAl(KAFA, y), h = j === 0 || j === 4 ? -0.01 : 0.014; r.push([Math.cos(a) * (rx + h), y - (j < 2 ? 0.012 : 0), cz + z * (rz + h)]); } G.push(r); });
    K.izgara(G, [hair], false);
    K.kutu2(hair, 0.045, 0.016, 0.018, 0.022, 1.803, kz(0.02, 1.803) + 0.004, 0, 0.2, -0.2);
  }
  if(o.sac !== 'yok'){
    sacYap(K, hair, SAC_TIP[o.sac || 'kisa']);
    if(o.sac === 'topuz') K.kure(hair, 0.075, 0.07, 0.07, 0, 2.07, -0.12, 8, 6);
  }
  if(o.gozluk) [1, -1].forEach(s => { const z = kz(0.064, 1.885); K.ekle(0x111827, new THREE.CylinderGeometry(0.041, 0.038, 0.01, 8), s * 0.064, 1.882, z + 0.018, Math.PI / 2, 0, 0, 1, 1, 0.82); K.uzuv(0x0b0f17, [s * 0.1, 1.895, z + 0.012], [s * 0.176, 1.895, 0.0], 0.006, 0.006, 4, false); if(s > 0) K.kutu(0x0b0f17, 0.2, 0.01, 0.012, 0, 1.898, z + 0.018); });
  const deri = 0x3f2a1a;
  if(o.sapka === 'kovboy'){ K.halkalar([[2.0, 0.33, 0.31, 0, o.sapkaR || 0x6b4a2b], [2.018, 0.34, 0.32, 0]], 14, 2); K.halkalar([[2.01, 0.186, 0.2, 0, 0x1f1a16], [2.05, 0.182, 0.196, 0, o.sapkaR || 0x6b4a2b], [2.16, 0.15, 0.175, 0], [2.2, 0.1, 0.13, 0]], 12, 2.2); }
  if(o.sapka === 'polis'){ K.halkalar([[1.985, 0.182, 0.196, -0.002, 0x0b1220], [2.03, 0.186, 0.2, -0.002, o.sapkaR || 0x1e3a8a], [2.08, 0.225, 0.235, 0], [2.105, 0.2, 0.21, 0]], 12, 2.1); K.ekle(0x0b1220, new THREE.CylinderGeometry(0.17, 0.17, 0.014, 12, 1, false, -1.2, 2.4), 0, 1.985, 0.085, 0.18); K.kutu(0xfacc15, 0.035, 0.04, 0.012, 0, 2.05, 0.215); }
  if(o.sapka === 'baret'){ const G = o.sapkaR || 0xfacc15; K.halkalar([[1.985, 0.2, 0.22, 0, ton(G, 0.85)], [2.0, 0.198, 0.215, 0, G], [2.07, 0.17, 0.19, 0], [2.12, 0.1, 0.12, 0], [2.135, 0.03, 0.04, 0]], 12, 2); K.ekle(ton(G, 0.9), new THREE.CylinderGeometry(0.19, 0.19, 0.014, 12, 1, false, -1.25, 2.5), 0, 1.99, 0.09, 0.14); K.kutu(ton(G, 1.1), 0.04, 0.03, 0.3, 0, 2.115, 0); }
  if(o.sapka === 'kask'){ const G = o.sapkaR || 0xfacc15; K.halkalar([[1.74, 0.17, 0.17, -0.045, ton(G, 0.6)], [1.76, 0.205, 0.205, -0.02, G], [1.9, 0.22, 0.235, -0.006], [2.02, 0.198, 0.212, -0.006], [2.1, 0.12, 0.13, -0.01], [2.12, 0.03, 0.03, -0.01]], 12, 2.1); onYuzCam(K); }
  if(o.sapka === 'asci'){ K.halkalar([[1.99, 0.18, 0.195, 0, 0xf1f5f9], [2.07, 0.178, 0.19, 0, 0xffffff], [2.12, 0.215, 0.225, 0], [2.2, 0.2, 0.21, 0], [2.23, 0.12, 0.13, 0]], 12, 2.1); }
  if(o.onluk){ onParca(K, T, o.onluk, 0.9, 1.45, y => y > 1.24 ? -0.105 : -0.165, y => y > 1.24 ? 0.105 : 0.165, o.kadin ? 0.03 : 0.018, 6, 6); K.kutu(o.onluk, 0.33, 0.3, 0.014, 0, 0.77, 0.15, -0.03); onParca(K, T, ton(o.onluk, 0.86), 1.0, 1.1, -0.08, 0.08, o.kadin ? 0.038 : 0.026, 2, 2); K.kutu2(o.onluk, 0.016, 0.22, 0.01, 0.088, 1.54, 0.118, -0.35, 0, -0.05); }
  if(o.papyon){ K.kutu(o.papyon, 0.022, 0.024, 0.02, 0, 1.605, 0.1); K.kutu2(o.papyon, 0.045, 0.042, 0.016, 0.032, 1.605, 0.098, 0, 0.1, 0.12); }
  const govde = K.bitir();
  // bacak: kalçadan döner; pantolon paçası ve spor ayakkabı
  const L = karma(), etek = tip === 'elbise', pr = etek ? skin : pants, ay = o.ayakkabi || (tip === 'takim' ? 0x1a1310 : 0x22252b), tb = tip === 'takim' ? 0x0c0a09 : 0xe5e7eb;
  L.halkalar([[-0.775, 0.06, 0.072, -0.004, ton(pr, 0.85)], [-0.73, etek ? 0.044 : 0.068, etek ? 0.052 : 0.08, -0.004, pr], [-0.55, etek ? 0.062 : 0.074, etek ? 0.07 : 0.086, -0.008], [-0.42, etek ? 0.062 : 0.08, etek ? 0.068 : 0.09, 0.004], [-0.2, 0.094, 0.106, 0], [-0.03, 0.104, 0.12, 0], [0.04, 0.09, 0.105, 0]], 10, 2.2);
  L.halkalar([[-0.85, 0.07, 0.148, 0.05, tb], [-0.822, 0.073, 0.152, 0.05, ay], [-0.79, 0.068, 0.142, 0.045], [-0.76, 0.06, 0.112, 0.022], [-0.71, 0.052, 0.068, -0.012]], 10, 2.4);
  if(tb !== 0x0c0a09) [0.045, 0.075, 0.105].forEach((z, i) => L.kutu(0xf8fafc, 0.06, 0.008, 0.012, 0, -0.745 - i * 0.013, z, 0.5));
  if(o.cizme) L.halkalar([[-0.79, 0.078, 0.1, 0, 0x2b1d12], [-0.7, 0.078, 0.092, -0.004], [-0.52, 0.088, 0.1, -0.006, 0x3d2a1b], [-0.49, 0.092, 0.104, -0.006]], 10, 2.2, false);
  // kol: omuzdan döner
  const kol = s => {
    const A = karma(), uzun = o.uzunKol !== undefined ? o.uzunKol : dis || tip === 'kapson', kr = shirt;
    if(uzun) A.halkalar([[-0.575, 0.05, 0.054, 0.026, ton(kr, 0.8), s * 0.026], [-0.54, 0.052, 0.056, 0.024, kr, s * 0.024], [-0.3, 0.064, 0.068, 0.004, undefined, s * 0.012], [-0.1, 0.076, 0.082, 0, undefined, s * 0.004], [-0.01, 0.08, 0.088, 0, undefined, -s * 0.004], [0.035, 0.062, 0.07, 0, undefined, -s * 0.022], [0.052, 0.03, 0.035, 0, undefined, -s * 0.035]], 8, 2.1);
    else {
      A.halkalar([[-0.57, 0.034, 0.04, 0.026, skin, s * 0.026], [-0.42, 0.049, 0.053, 0.012, undefined, s * 0.018], [-0.3, 0.05, 0.053, 0.004, undefined, s * 0.012], [-0.15, 0.056, 0.06, 0, undefined, s * 0.006]], 10, 2);
      A.halkalar([[-0.235, 0.074, 0.08, 0, ton(kr, 0.8), s * 0.009], [-0.215, 0.076, 0.082, 0, kr, s * 0.008], [-0.1, 0.078, 0.084, 0, undefined, s * 0.004], [-0.01, 0.08, 0.088, 0, undefined, -s * 0.004], [0.035, 0.062, 0.07, 0, undefined, -s * 0.022], [0.052, 0.03, 0.035, 0, undefined, -s * 0.035]], 8, 2.1);
    }
    A.halkalar([[-0.735, 0.018, 0.034, 0.034, skin, s * 0.02], [-0.69, 0.025, 0.044, 0.034, undefined, s * 0.024], [-0.62, 0.03, 0.046, 0.03, undefined, s * 0.027], [-0.56, 0.032, 0.037, 0.026, undefined, s * 0.026]], 8, 2.2);
    A.kure(skin, 0.016, 0.036, 0.017, s * 0.018, -0.64, 0.078, 6, 5);
    if(s < 0 && !uzun){ A.halkalar([[-0.545, 0.04, 0.046, 0.025, 0x1c1917, s * 0.025], [-0.515, 0.041, 0.047, 0.023, undefined, s * 0.024]], 10, 2, false); A.kutu(0xfbbf24, 0.012, 0.036, 0.036, -0.066, -0.53, 0.024); }
    return A.bitir();
  };
  return INSAN_CACHE[key] = {govde, bacak: L.bitir(), kolL: kol(-1), kolR: kol(1)};
}
function onYuzCam(K){ // kask vizörü
  const G = [], n = 8;
  [1.82, 1.87, 1.93, 1.96].forEach((y, j) => { const r = []; for(let i = 0; i <= n; i++){ const a = 0.35 + (Math.PI - 0.7) * i / n; r.push([Math.cos(a) * 0.228, y, -0.004 + Math.sin(a) * (j === 0 || j === 3 ? 0.234 : 0.246)]); } G.push(r); });
  K.izgara(G, [0x0f1b2a], false);
}
function human(shirt, pants, skin, hair, o = {}){
  const g = new THREE.Group(), I = insanGeo(shirt, pants, skin, hair, o);
  addTo(g, I.govde, KARMA_M, 0, 0, 0);
  addTo(g, I.bacak, KARMA_M, -0.1, 0.85, 0).name = 'legL';
  addTo(g, I.bacak, KARMA_M, 0.1, 0.85, 0).name = 'legR';
  [['armL', I.kolL, -1], ['armR', I.kolR, 1]].forEach(([ad, geo, s]) => {
    const kol = new THREE.Group();
    kol.position.set(s * (o.kadin ? 0.212 : 0.247), 1.515, 0); kol.name = ad;
    addTo(kol, geo, KARMA_M, 0, 0, 0);
    g.add(kol);
  });
  addBlob(g, 0.5, 0.5);
  return g;
}
return human;
})();
