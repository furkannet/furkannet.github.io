// Döner oyunundaki arabaların modelleri (index.html'den alındı)
// [kimlik, ad, tip, renk]
const ARABALAR = [
  ['kucuk', '🚗 MINI Cooper Hatchback', 'sedan', '#e11d48'],
  ['tofas', '🚗 Tofaş Şahin 1.6 ie', 'sedan', '#8b1a1a'],
  ['kartal', '🚗 Tofaş Kartal SLX', 'van', '#7f1d1d'],
  ['sedan', '🚙 BMW M3 Sedan (Bavyera)', 'sedan', '#2563eb'],
  ['taksi', '🚕 Fiat Egea Ticari Taksi', 'taxi', '#f1c40f'],
  ['klasik', '🚘 1959 Cadillac Eldorado (Pembe)', 'sedan', '#db2777'],
  ['minibus', '🚐 Mercedes Vito VIP Minibüs', 'van', '#f5f6fa'],
  ['pickup', '🛻 Ford Ranger Raptor 4x4', 'pickup', '#ea580c'],
  ['suv', '🚙 Range Rover Autobiography', 'suv', '#334155'],
  ['spor', '🏎️ Porsche 911 GT3 RS', 'sport', '#c0392b'],
  ['elektrikli', '⚡ TOGG T10X / Tesla Elektrikli', 'sedan', '#0284c7'],
  ['luks', '🖤 Rolls-Royce Phantom Makam', 'sedan', '#1c1c1c'],
  ['gwagon', '🛡️ Mercedes-AMG G63 (G-Wagon)', 'suv', '#0f172a'],
  ['lambo', '🏎️ Lamborghini Aventador SVJ', 'sport', '#facc15'],
  ['ferrari', '🏎️ Ferrari F8 Tributo', 'sport', '#ef4444'],
  ['bugatti', '👑 Bugatti Chiron Pur Sport', 'sport', '#1d4ed8']
];
const donerArabasi = (() => {
const TAU = Math.PI * 2, MC = {};
const M = c => MC[c] || (MC[c] = new THREE.MeshLambertMaterial({color: c, side: THREE.DoubleSide}));
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const GEO = {};
const addTo = (ana, geo, mal, x, y, z) => { const m = new THREE.Mesh(geo, mal); m.position.set(x, y, z); ana.add(m); return m; };
function tex(w, h, fn){
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  fn(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.anisotropy = 2;
  return t;
}
const TAIL_M = new THREE.MeshBasicMaterial({color:0xe0283f});
const HEAD_M = new THREE.MeshBasicMaterial({color:0xfff6c8});
const PLATE_M = new THREE.MeshLambertMaterial({map: tex(128, 32, (g, w, h) => {
  g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1b1b1b'; g.font = 'bold 22px monospace';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('06 ABC 123', w/2, h/2 + 1);
})});
const TAXI_M = new THREE.MeshBasicMaterial({color:0xffd000});
const CHROME_M = M(0xd1d5db);
const DARK_GRILLE_M = M(0x0b0f17);
const GLASS_M = new THREE.MeshLambertMaterial({color: 0x2a4258, emissive: 0x0d1a28}), TRIM_M = M(0x1a1a1a), TIRE_M = M(0x111111), RIM_M = M(0xc8ccd2);
GEO.plate = new THREE.PlaneGeometry(0.5, 0.13);
GEO.amblem = new THREE.PlaneGeometry(0.2, 0.075);
const BRAND_BADGE_CACHE = {};
// Yazı yok: her marka kendi uydurma sembolünü alır (gerçek logolara benzemez; ad bazlı sabit seçilir)
const BADGE_SEKIL = ['halka', 'yildiz', 'elmas', 'kalkan', 'ucgen', 'cizgi'];
function getBrandBadgeMat(key, bgCol, fgCol, borderCol, text, subText){
  if(BRAND_BADGE_CACHE[key]) return BRAND_BADGE_CACHE[key];
  let hash = 0;
  for(let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) | 0;
  const sekil = BADGE_SEKIL[Math.abs(hash) % BADGE_SEKIL.length];
  const mat = new THREE.MeshBasicMaterial({
    map: tex(256, 96, (g, w, h) => {
      g.fillStyle = bgCol;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = borderCol;
      g.lineWidth = 8;
      g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = fgCol;
      g.strokeStyle = fgCol;
      const cx = w / 2, cy = h / 2, r = h * 0.32;
      if(sekil === 'halka'){
        g.lineWidth = 10;
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.arc(cx, cy, r * 0.35, 0, Math.PI * 2); g.fill();
      } else if(sekil === 'yildiz'){
        g.beginPath();
        for(let i = 0; i < 10; i++){
          const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
          g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
        }
        g.closePath(); g.fill();
      } else if(sekil === 'elmas'){
        g.beginPath();
        g.moveTo(cx, cy - r); g.lineTo(cx + r * 0.7, cy); g.lineTo(cx, cy + r); g.lineTo(cx - r * 0.7, cy);
        g.closePath(); g.fill();
      } else if(sekil === 'kalkan'){
        g.beginPath();
        g.moveTo(cx - r * 0.8, cy - r * 0.8); g.lineTo(cx + r * 0.8, cy - r * 0.8); g.lineTo(cx + r * 0.8, cy);
        g.quadraticCurveTo(cx + r * 0.8, cy + r * 0.8, cx, cy + r);
        g.quadraticCurveTo(cx - r * 0.8, cy + r * 0.8, cx - r * 0.8, cy);
        g.closePath(); g.fill();
      } else if(sekil === 'ucgen'){
        g.beginPath();
        g.moveTo(cx, cy - r); g.lineTo(cx + r, cy + r * 0.8); g.lineTo(cx - r, cy + r * 0.8);
        g.closePath(); g.fill();
      } else {
        g.fillRect(cx - r, cy - r * 0.7, r * 2, r * 0.36);
        g.fillRect(cx - r, cy - r * 0.18, r * 2, r * 0.36);
        g.fillRect(cx - r, cy + r * 0.34, r * 2, r * 0.36);
      }
    })
  });
  BRAND_BADGE_CACHE[key] = mat;
  return mat;
}

/* ================= Gerçekçi arabalar ================= */
// Her model kendi yan profilinden örülür; parçalar malzemeye göre tek geometride birleşir (az çizim) ve önbellekte paylaşılır.
// Ön taraf -z yönü. Yazı yok, amblemler uydurma sembol.
const ARAC_CACHE = {};
const cizgide = (p, z) => { // [[z, değer], ...] kırık çizgisinde ara değer
  if(z <= p[0][0]) return p[0][1];
  for(let i = 1; i < p.length; i++) if(z <= p[i][0]) return p[i-1][1] + (p[i][1] - p[i-1][1]) * (z - p[i-1][0]) / (p[i][0] - p[i-1][0]);
  return p[p.length - 1][1];
};
// üçgenlerden yumuşak ama keskin kenarları koruyan geometri
function yumusakGeo(poz){
  const n = poz.length / 9, yuz = [], harita = new Map(), nor = new Float32Array(poz.length);
  const anahtar = i => (Math.round(poz[i] * 500) + 4096) * 67108864 + (Math.round(poz[i+1] * 500) + 4096) * 8192 + Math.round(poz[i+2] * 500) + 4096;
  for(let t = 0; t < n; t++){
    const i = t * 9, ax = poz[i+3] - poz[i], ay = poz[i+4] - poz[i+1], az = poz[i+5] - poz[i+2];
    const bx = poz[i+6] - poz[i], by = poz[i+7] - poz[i+1], bz = poz[i+8] - poz[i+2];
    const f = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
    f.push(Math.hypot(f[0], f[1], f[2]) || 1e-9);
    yuz.push(f);
    for(let k = 0; k < 3; k++){ const a = anahtar(i + k * 3); if(!harita.has(a)) harita.set(a, []); harita.get(a).push(f); }
  }
  for(let t = 0; t < n; t++) for(let k = 0; k < 3; k++){
    const i = t * 9 + k * 3, f = yuz[t], s = [0, 0, 0];
    for(const o of harita.get(anahtar(i))) if((f[0]*o[0] + f[1]*o[1] + f[2]*o[2]) / (f[3] * o[3]) > 0.8){ s[0] += o[0]; s[1] += o[1]; s[2] += o[2]; }
    const u = Math.hypot(s[0], s[1], s[2]) || 1;
    nor[i] = s[0] / u; nor[i+1] = s[1] / u; nor[i+2] = s[2] / u;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(poz), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return g;
}
function aracYapici(){
  const parca = {};
  const al = m => parca[m] || (parca[m] = []);
  const uc = (m, a, b, c) => al(m).push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  const dort = (m, a, b, c, d) => { uc(m, a, b, c); uc(m, a, c, d); };
  const gecici = new THREE.Object3D();
  const ekle = (m, geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    gecici.position.set(x, y, z); gecici.rotation.set(rx, ry, rz); gecici.scale.set(sx, sy, sz); gecici.updateMatrix();
    const p = geo.toNonIndexed().applyMatrix4(gecici.matrix).attributes.position.array, hedef = al(m);
    for(let i = 0; i < p.length; i++) hedef.push(p[i]);
  };
  const Y = {parca, dort, ekle};
  Y.kutu = (m, w, h, d, x, y, z, rx, ry, rz) => ekle(m, B(w, h, d), x, y, z, rx, ry, rz);
  // iki yana simetrik kutu / disk (diskin yüzü öne-arkaya bakar)
  Y.kutu2 = (m, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => [1, -1].forEach(s => Y.kutu(m, w, h, d, s * x, y, z, rx, -s * ry, s * rz)); // ry: köşeye doğru dönüklük
  Y.disk = (m, r, d, x, y, z, sx = 1, seg = 12) => ekle(m, new THREE.CylinderGeometry(r, r, d, seg).rotateX(Math.PI / 2), x, y, z, 0, 0, 0, sx, 1, 1);
  Y.disk2 = (m, r, d, x, y, z, sx, seg) => [1, -1].forEach(s => Y.disk(m, r, d, s * x, y, z, sx, seg));
  Y.kure2 = (m, rx, ry, rz, x, y, z, dx = 0) => [1, -1].forEach(s => ekle(m, new THREE.SphereGeometry(1, 10, 8), s * x, y, z, dx, 0, 0, rx, ry, rz));
  // kesitleri birbirine ören yüzey; kesit: sağ yarının [x, y] noktaları (alttan üst ortaya)
  Y.orgu = (m, zler, kesit, kapak) => {
    const K = zler.map(z => kesit(z).map(p => [p[0], p[1], p[2] === undefined ? z : p[2]]));
    const ters = p => [-p[0], p[1], p[2]];
    for(let i = 1; i < K.length; i++) for(let j = 1; j < K[i].length; j++){
      const a = K[i-1][j-1], b = K[i][j-1], c = K[i][j], d = K[i-1][j];
      dort(m, a, d, c, b);
      dort(m, ters(a), ters(b), ters(c), ters(d));
    }
    if(kapak) [K[0], K[K.length - 1]].forEach((k, s) => {
      for(let j = 1; j < k.length; j++){
        const a = k[j-1], b = k[j];
        if(s) dort(m, ters(a), a, b, ters(b)); else dort(m, a, ters(a), ters(b), b);
      }
    });
  };
  // alt gövde: o = {ust, om (omuz), gen (yarı genişlik), aks:[ön, arka], kose, alt, R}
  Y.govde = (m, o) => {
    Y.ust = o.ust;
    const alt = o.alt || 0.24, R = o.R || 0.42, kose = o.kose || 0.1, zs = new Set();
    [o.ust, o.gen, o.om || []].forEach(p => p.forEach(q => zs.add(q[0])));
    o.aks.forEach(a => { for(let k = 0; k <= 6; k++) zs.add(+(a - R * Math.cos(k * Math.PI / 6)).toFixed(4)); });
    const bas = o.ust[0][0], son = o.ust[o.ust.length - 1][0];
    const zler = [...zs].filter(z => z >= bas && z <= son).sort((a, b) => a - b);
    const kesit = (z, duz) => {
      let b = alt;
      if(!duz) o.aks.forEach(a => { const d = Math.abs(z - a); if(d < R) b = Math.max(b, 0.36 + Math.sqrt(R * R - d * d) * 0.97); });
      const t = cizgide(o.ust, z), s = o.om ? cizgide(o.om, z) : t - 0.05, h = cizgide(o.gen, z);
      b = Math.min(b, s - 0.03);
      const y2 = Math.max(b + 0.01, s - kose);
      const q = s - y2;
      return [[h * 0.965, b], [h, b + (y2 - b) * 0.5], [h - kose * 0.07, y2], [h - kose * 0.3, y2 + q * 0.62], [h - kose, s], [h * 0.55, t * 0.75 + s * 0.25], [0, t]];
    };
    Y.orgu(m, zler, z => kesit(z), true);
    // önden/arkadan bakınca (x, y) noktasının gövdedeki derinliği: farlar gövdeye tam oturur
    const kk = zler.map(z => kesit(z, true));
    const genis = (z, y) => {
      let j = 1; while(j < zler.length - 1 && zler[j] < z) j++;
      const f = Math.min(1, Math.max(0, (z - zler[j-1]) / (zler[j] - zler[j-1])));
      const A = kk[j-1], C = kk[j], n = A.length, X = i => A[i][0] + (C[i][0] - A[i][0]) * f, H = i => A[i][1] + (C[i][1] - A[i][1]) * f;
      let y0 = H(0);
      if(y <= y0) return X(0);
      for(let i = 1; i < n; i++){ const y1 = H(i); if(y <= y1) return X(i-1) + (X(i) - X(i-1)) * (y - y0) / (y1 - y0 || 1); y0 = y1; }
      return -1;
    };
    Y.derin = (x, y, yon) => { // önce kaba, sonra ince adımla arar
      const uc0 = yon < 0 ? bas : son;
      for(let i = 0; i <= 90; i += 6) if(genis(uc0 - yon * i * 0.01, y) >= x){ for(let q = Math.max(0, i - 5); q <= i; q++) if(genis(uc0 - yon * q * 0.01, y) >= x) return uc0 - yon * q * 0.01; }
      return uc0 - yon * 0.9;
    };
    // iç çamurluk ve taban: tekerlek boşluğundan arkası görünmesin
    o.aks.forEach(a => {
      const h = cizgide(o.gen, a), t = Math.min(cizgide(o.ust, a - 0.4), cizgide(o.ust, a + 0.4)) - 0.08;
      Y.kutu('trim', (h - 0.3) * 2, t - 0.2, 0.86, 0, (t + 0.2) / 2, a);
    });
    Y.kutu('trim', 1.5, 0.14, son - bas - 0.3, 0, alt + 0.03, (son + bas) / 2);
  };
  // kabin: camdan örülür, üstüne tavan ve direkler biner. o = {z:[[z,y]..], y0, y1, w0, w1, tavan:[z1,z2], direk:[[alt1,alt2,üst1,üst2,malzeme]..]}
  Y.kabin = o => {
    Y.dam = o.z; Y.tavan = o.tavan; Y.kab = o;
    const gen = y => o.w0 + (o.w1 - o.w0) * (y - o.y0) / (o.y1 - o.y0);
    const kesit = kal => z => {
      const T = cizgide(o.z, z), e = Math.max(o.y0 - 0.03, T - 0.07), r = Math.min(0.12, (T - o.y0) * 0.5 + 0.02);
      return [[gen(e) + kal, e - (kal ? 0.015 : 0)], [gen(T) - r * 0.3 + kal, e + (T - e) * 0.62 + kal * 0.5], [gen(T) - r + kal, T + kal], [gen(T) * 0.5, T + 0.02 + kal], [0, T + 0.028 + kal]];
    };
    const zler = o.z.map(p => p[0]);
    Y.icMekan(o);
    Y.orgu('cam', zler, z => [[gen(o.y0 - 0.05), o.y0 - 0.05], ...kesit(0)(z)], true);
    const [t1, t2] = o.tavan;
    Y.orgu(o.tavanM || 'boya', [...new Set([t1, ...zler.filter(z => z > t1 && z < t2), t2])], kesit(0.014), true);
    (o.direk || []).forEach(([a1, a2, u1, u2, m]) => {
      const n = (z, ust) => { const y = ust ? cizgide(o.z, z) - 0.06 : Math.min(o.y0 - 0.02, 9); return [gen(y) + 0.013, y, z]; };
      const p = [n(a1), n(a2), n(u2, 1), n(u1, 1)];
      dort(m || 'boya', p[0], p[3], p[2], p[1]);
      const q = p.map(v => [-v[0], v[1], v[2]]);
      dort(m || 'boya', q[0], q[1], q[2], q[3]);
    });
    // ön cam kenar çerçevesi
    const z0 = o.z[0][0], T1 = cizgide(o.z, t1);
    [1, -1].forEach(s => {
      const a = [s * gen(o.y0), o.y0, z0 - 0.012], b = [s * (gen(o.y0) - 0.07), o.y0 + 0.012, z0 - 0.016];
      const c = [s * (gen(T1) - 0.16), T1 + 0.02, t1 - 0.012], d = [s * gen(T1 - 0.05), T1 - 0.05, t1 - 0.012];
      if(s > 0) dort(o.aM || 'boya', a, b, c, d); else dort(o.aM || 'boya', a, d, c, b);
    });
  };
  Y.ayna = (w, y, z, m = 'boya') => {
    Y.kutu2('trim', 0.3, 0.035, 0.06, w - 0.05, y - 0.035, z + 0.02);
    [1, -1].forEach(s => { ekle(m, new THREE.SphereGeometry(1, 8, 6), s * (w + 0.09), y + 0.02, z, 0, 0, 0, 0.1, 0.065, 0.06); Y.kutu('krom', 0.14, 0.085, 0.012, s * (w + 0.09), y + 0.02, z + 0.055); });
  };
  // gövde yüzeyine oturan dörtgen (a, b: [x, alt y, üst y]) ve halka; yon: -1 ön, 1 arka
  Y.yama2 = (m, yon, a, b, kal = 0.01) => {
    const n = 9, r = 4, N = (i, j, s) => { const f = i / n, x = a[0] + (b[0] - a[0]) * f, y1 = a[1] + (b[1] - a[1]) * f, y2 = a[2] + (b[2] - a[2]) * f, y = y1 + (y2 - y1) * j / r; return [s * (x + kal * 0.8), y + kal * 0.6, Y.derin(x, y, yon) + yon * kal * 1.5]; };
    [1, -1].forEach(s => { for(let i = 0; i < n; i++) for(let j = 0; j < r; j++){ const p = [N(i, j, s), N(i + 1, j, s), N(i + 1, j + 1, s), N(i, j + 1, s)]; if(s * yon < 0) p.reverse(); dort(m, ...p); } });
  };
  Y.halka2 = (m, yon, cx, cy, r1, r2, kal = 0.012, bombe = 0) => {
    const n = 14, N = (i, r, s) => { const t = i / n * TAU, x = cx + Math.cos(t) * r, y = cy + Math.sin(t) * r; return [s * (x + kal * 0.8), y + kal * 0.6, Y.derin(x, y, yon) + yon * (kal * 1.5 + bombe * (1 - r * r / (r2 * r2)))]; };
    const rr = r1 ? [r1, r2] : [0, r2 * 0.6, r2];
    [1, -1].forEach(s => { for(let k = 1; k < rr.length; k++) for(let i = 0; i < n; i++){ const p = [N(i, rr[k-1], s), N(i, rr[k], s), N(i + 1, rr[k], s), N(i + 1, rr[k-1], s)]; if(s * yon < 0) p.reverse(); dort(m, ...p); } });
  };
  // camdan görünen iç mekân: torpido, direksiyon, koltuklar
  Y.icMekan = o => {
    const [t1, t2] = o.tavan, ust = o.y1 - 0.2, on = t1 + 0.5, sira = [on];
    if(t2 - on > 0.55) sira.push(Math.min(t2 + 0.1, on + 0.95));
    if(t2 - on > 1.9) sira.push(on + 1.75);
    Y.kutu('trim', o.w0 * 1.7, 0.1, 0.34, 0, o.y0 + 0.02, (o.z[0][0] + t1) / 2 + 0.24);
    sira.forEach(z => {
      const u = Math.min(ust, cizgide(o.z, z + 0.14) - 0.14); // koltuk camdan taşmasın
      if(u - o.y0 < 0.06) return;
      Y.kutu2('ic', 0.4, u - o.y0 + 0.1, 0.11, 0.33, (u + o.y0) / 2 - 0.08, z, 0.14); Y.kutu2('ic', 0.22, 0.12, 0.08, 0.33, u + 0.04, z + 0.04, 0.14);
    });
    ekle('trim', new THREE.TorusGeometry(0.15, 0.018, 5, 12), -0.33, o.y0 + 0.09, on - 0.48, -0.4);
  };
  Y.kapilar = (w, y1, y2, zler, kolY, kolM = 'boya') => {
    zler.forEach(z => Y.kutu2('trim', 0.012, y2 - y1, 0.014, w - 0.003, (y1 + y2) / 2, z));
    zler.slice(1).forEach(z => Y.kutu2(kolM, 0.03, 0.03, 0.16, w + 0.005, kolY, z - 0.14));
  };
  return Y;
}
// dik/yatay çizgi yardımcıları
const cizgiler = (Y, m, adet, w, h, d, x1, x2, y, z) => { for(let i = 0; i < adet; i++) Y.kutu(m, w, h, d, x1 + (x2 - x1) * i / (adet - 1), y, z); };
const yatay = (Y, m, adet, w, h, d, y1, y2, z) => { for(let i = 0; i < adet; i++) Y.kutu(m, w, h, d, 0, y1 + (y2 - y1) * i / (adet - 1), z); };
const ARACLAR = {
  // 🚙 M3: çift böbrek ızgara, halka farlar, kaput kabarıklığı, 4'lü egzoz
  sedan(Y){
    const L = 2.2, W = 0.95;
    Y.govde('boya', {aks: [-1.36, 1.32], kose: 0.12,
      ust: [[-2.2, 0.68], [-2.13, 0.78], [-1.9, 0.85], [-1.0, 0.96], [1.3, 1.0], [2.05, 1.02], [2.2, 0.95]],
      gen: [[-2.2, 0.72], [-2.08, 0.84], [-1.75, 0.94], [-1.3, 0.955], [0, 0.93], [1.3, 0.96], [1.95, 0.91], [2.2, 0.8]]});
    Y.kabin({y0: 0.96, y1: 1.44, w0: 0.8, w1: 0.62, z: [[-1.05, 0.95], [-0.32, 1.4], [0.1, 1.44], [0.65, 1.4], [1.45, 0.99]], tavan: [-0.32, 0.7],
      direk: [[-1.03, -0.93, -0.32, -0.24], [0.12, 0.2, 0.12, 0.18, 'trim'], [0.86, 1.44, 0.6, 0.72]]});
    [1, -1].forEach(s => { // böbrekler
      Y.kutu('krom', 0.35, 0.27, 0.08, s * 0.19, 0.64, -L - 0.01); Y.kutu('izgara', 0.3, 0.22, 0.08, s * 0.19, 0.64, -L - 0.02);
      for(let i = -2; i <= 2; i++) Y.kutu('krom', 0.012, 0.2, 0.08, s * 0.19 + i * 0.055, 0.64, -L - 0.025);
    });
    Y.yama2('izgara', -1, [0.4, 0.62, 0.765], [0.87, 0.67, 0.8]); [[0.5, 0.692], [0.68, 0.715]].forEach(([x, y]) => { Y.halka2('far', -1, x, y, 0.034, 0.062, 0.02); Y.halka2('krom', -1, x, y, 0, 0.022, 0.02); });
    Y.kutu('izgara', 0.8, 0.13, 0.08, 0, 0.38, -L); Y.yama2('izgara', -1, [0.48, 0.32, 0.47], [0.83, 0.3, 0.5]);
    Y.kutu('trim', 1.5, 0.03, 0.2, 0, 0.25, -L + 0.03);
    Y.yama2('stop', 1, [0.36, 0.8, 0.88], [0.87, 0.78, 0.9]); Y.yama2('stop', 1, [0.66, 0.68, 0.8], [0.87, 0.66, 0.8]);
    Y.kutu('trim', 1.1, 0.18, 0.08, 0, 0.32, L); Y.disk('krom', 0.055, 0.14, 0.4, 0.31, L + 0.03); Y.disk('krom', 0.055, 0.14, 0.54, 0.31, L + 0.03); Y.disk('krom', 0.055, 0.14, -0.4, 0.31, L + 0.03); Y.disk('krom', 0.055, 0.14, -0.54, 0.31, L + 0.03);
    Y.kutu('trim', 1.4, 0.03, 0.12, 0, 1.04, L - 0.1); Y.kutu2('trim', 0.02, 0.1, 0.28, W, 0.72, -0.86);
    Y.kapilar(0.945, 0.36, 0.92, [-0.85, 0.16, 1.0], 0.84); Y.ayna(0.88, 1.0, -0.8);
    return {L, W, jant: 'cok', plakaO: 0.48, plakaA: 0.6, amblem: ['bmw', 0.81, 0.92, '#1d4ed8', '#ffffff'], aks: [-1.36, 1.32]};
  },
  // 🚗 Mini: kısa, dik cam, kocaman yuvarlak farlar, beyaz tavan ve şeritler
  kucuk(Y){
    const L = 1.84;
    Y.govde('boya', {aks: [-1.18, 1.2], kose: 0.14,
      ust: [[-1.84, 0.72], [-1.76, 0.86], [-1.5, 0.94], [-0.85, 0.99], [1.5, 1.02], [1.84, 0.98]],
      gen: [[-1.84, 0.7], [-1.72, 0.82], [-1.4, 0.9], [-1.1, 0.92], [0, 0.89], [1.2, 0.93], [1.65, 0.88], [1.84, 0.76]]});
    Y.kabin({y0: 0.98, y1: 1.47, w0: 0.8, w1: 0.7, z: [[-0.86, 0.98], [-0.46, 1.42], [0.2, 1.47], [1.25, 1.44], [1.62, 1.0]], tavan: [-0.46, 1.34], tavanM: 0xf8fafc, aM: 'trim',
      direk: [[-0.84, -0.76, -0.46, -0.38, 'trim'], [0.3, 0.38, 0.3, 0.36, 'trim'], [1.3, 1.6, 1.16, 1.28, 'trim']]});
    Y.disk2('krom', 0.175, 0.16, 0.58, 0.76, -L + 0.09); Y.disk2('far', 0.145, 0.16, 0.58, 0.76, -L + 0.075);
    Y.kutu('krom', 0.82, 0.3, 0.06, 0, 0.6, -L); Y.kutu('izgara', 0.76, 0.24, 0.07, 0, 0.6, -L - 0.005); yatay(Y, 'krom', 3, 0.76, 0.014, 0.08, 0.54, 0.66, -L - 0.005);
    Y.kutu('izgara', 1.1, 0.12, 0.06, 0, 0.36, -L); Y.disk2('far', 0.06, 0.06, 0.5, 0.37, -L - 0.01);
    [-1.18, 1.2].forEach(a => { for(let k = 0; k < 7; k++){ const t = Math.PI * (k + 0.5) / 7; Y.kutu2('trim', 0.03, 0.07, 0.21, cizgide([[-1.6, 0.86], [-1.18, 0.915], [1.2, 0.925], [1.6, 0.9]], a - Math.cos(t) * 0.44), 0.36 + Math.sin(t) * 0.44, a - Math.cos(t) * 0.44, t - Math.PI / 2); } });
    Y.kutu2('trim', 0.03, 0.09, 1.55, 0.89, 0.29, 0);
    Y.yama2('krom', 1, [0.57, 0.62, 0.92], [0.78, 0.62, 0.92]); Y.yama2('stop', 1, [0.6, 0.65, 0.89], [0.75, 0.65, 0.89], 0.018);
    Y.disk2('krom', 0.05, 0.12, 0.1, 0.3, L + 0.02); Y.kapilar(0.905, 0.36, 0.95, [-0.72, 0.42], 0.87, 'krom'); Y.ayna(0.84, 1.03, -0.62, 0xf8fafc);
    return {L, W: 0.92, jant: 'bes', plakaO: 0.46, plakaA: 0.55, amblem: ['mini', 0.83, 0.88, '#111827', '#ffffff'], aks: [-1.18, 1.2], serit: 0xf8fafc};
  },
  // 🚗 Şahin: köşeli üç kutu gövde, ikiz kare farlar, krom tamponlar
  tofas(Y, kartal){
    const L = 2.12, W = 0.87;
    Y.govde('boya', {aks: [-1.32, 1.22], kose: 0.035, R: 0.4,
      ust: [[-2.12, 0.86], [-2.06, 0.9], [-1.0, 0.95], [1.3, 0.96], [2.06, 0.94], [2.12, 0.9]],
      gen: [[-2.12, 0.83], [-2.02, 0.86], [2.02, 0.86], [2.12, 0.83]]});
    Y.kabin(kartal
      ? {y0: 0.95, y1: 1.44, w0: 0.77, w1: 0.64, z: [[-1.0, 0.95], [-0.52, 1.41], [0, 1.44], [1.6, 1.42], [2.02, 0.97]], tavan: [-0.52, 1.66],
         direk: [[-0.98, -0.9, -0.52, -0.44], [0.0, 0.07, 0.0, 0.06], [0.88, 0.95, 0.86, 0.92], [1.88, 2.01, 1.52, 1.62]]}
      : {y0: 0.95, y1: 1.43, w0: 0.77, w1: 0.63, z: [[-1.0, 0.95], [-0.52, 1.4], [0, 1.43], [0.72, 1.4], [1.15, 0.97]], tavan: [-0.52, 0.72],
         direk: [[-0.98, -0.9, -0.52, -0.44], [0.0, 0.07, 0.0, 0.06], [0.9, 1.14, 0.62, 0.72]]});
    Y.kutu('izgara', 1.6, 0.24, 0.06, 0, 0.7, -L - 0.005); yatay(Y, 'trim', 5, 0.76, 0.018, 0.07, 0.62, 0.78, -L - 0.015); Y.kutu('krom', 1.62, 0.02, 0.07, 0, 0.82, -L - 0.01);
    Y.kutu2('krom', 0.4, 0.21, 0.06, 0.57, 0.7, -L - 0.015); Y.kutu2('far', 0.17, 0.17, 0.06, 0.48, 0.7, -L - 0.025); Y.kutu2('far', 0.17, 0.17, 0.06, 0.67, 0.7, -L - 0.025);
    Y.kutu2(0xf59e0b, 0.06, 0.17, 0.12, 0.83, 0.7, -L + 0.03);
    [[-L - 0.05], [L + 0.05]].forEach(([z]) => { Y.kutu('krom', 1.78, 0.13, 0.12, 0, 0.45, z); Y.kutu('trim', 1.8, 0.04, 0.14, 0, 0.45, z); Y.kutu2('krom', 0.05, 0.13, 0.35, 0.875, 0.45, z * 0.93); });
    Y.kutu2('stop', 0.34, 0.2, 0.05, 0.62, 0.72, L + 0.005); Y.kutu2(0xf59e0b, 0.1, 0.2, 0.055, 0.74, 0.72, L + 0.005); Y.kutu2(0xf8fafc, 0.08, 0.09, 0.056, 0.52, 0.67, L + 0.005);
    Y.kutu2('trim', 0.02, 0.05, 3.3, W, 0.6, 0); Y.kutu2('krom', 0.02, 0.018, 2.0, 0.79, 0.965, 0.1);
    if(kartal) Y.kutu2('trim', 0.03, 0.07, 1.7, 0.5, 1.46, 0.6, 0.012);
    else for(let i = 0; i < 4; i++) Y.kutu('trim', 1.24 + i * 0.04, 0.015, 0.09, 0, 1.36 - i * 0.1, 0.78 + i * 0.105);
    Y.disk('krom', 0.035, 0.14, -0.5, 0.27, L + 0.03); Y.kapilar(0.868, 0.32, 0.92, [-0.86, 0.04, 0.9], 0.8, 'krom'); Y.ayna(0.8, 1.0, -0.76, 'trim');
    return {L: L + 0.09, W, jant: 'celik', plakaO: 0.45, plakaA: 0.72, amblem: ['tofas', 0.7, 0.86, '#1e3a8a', '#ffffff'], aks: [-1.32, 1.22]};
  },
  kartal(Y){ return ARACLAR.tofas(Y, true); },
  // 🚕 Egea taksi
  taksi(Y){
    const L = 2.18, W = 0.92;
    Y.govde('boya', {aks: [-1.32, 1.28], kose: 0.12,
      ust: [[-2.18, 0.7], [-2.08, 0.82], [-1.8, 0.89], [-1.05, 0.98], [1.4, 1.02], [2.05, 1.05], [2.18, 0.96]],
      gen: [[-2.18, 0.68], [-2.04, 0.82], [-1.7, 0.91], [0, 0.91], [1.4, 0.92], [1.95, 0.88], [2.18, 0.76]]});
    Y.kabin({y0: 0.98, y1: 1.48, w0: 0.79, w1: 0.61, z: [[-1.12, 0.97], [-0.35, 1.43], [0.1, 1.48], [0.7, 1.43], [1.5, 1.03]], tavan: [-0.35, 0.74],
      direk: [[-1.1, -1.0, -0.35, -0.27], [0.08, 0.16, 0.08, 0.14, 'trim'], [1.0, 1.49, 0.64, 0.76]]});
    Y.kutu('izgara', 0.86, 0.13, 0.08, 0, 0.7, -L); for(let r = 0; r < 2; r++) cizgiler(Y, 'krom', 9, 0.05, 0.022, 0.09, -0.38, 0.38, 0.67 + r * 0.055, -L - 0.005);
    Y.yama2('izgara', -1, [0.42, 0.66, 0.75], [0.89, 0.72, 0.85]); Y.yama2('far', -1, [0.46, 0.68, 0.735], [0.86, 0.74, 0.825], 0.018);
    Y.kutu('izgara', 1.05, 0.15, 0.08, 0, 0.42, -L); Y.disk2('far', 0.055, 0.1, 0.46, 0.42, -L - 0.01);
    Y.yama2('stop', 1, [0.38, 0.76, 0.87], [0.86, 0.76, 0.93]); Y.kutu('trim', 1.2, 0.14, 0.08, 0, 0.32, L);
    for(let i = 0; i < 20; i++) Y.kutu2(i % 2 ? 'trim' : 0xf8fafc, 0.014, 0.05, 0.1, W - 0.002, 0.66 + (i % 4 < 2 ? 0 : 0.05), -0.86 + i * 0.1);
    Y.kapilar(0.917, 0.36, 0.95, [-0.88, 0.12, 0.98], 0.86); Y.ayna(0.86, 1.03, -0.86); Y.kutu('sari', 0.5, 0.16, 0.24, 0, 1.6, 0); Y.kutu('trim', 0.52, 0.03, 0.26, 0, 1.52, 0);
    return {L, W, jant: 'bes', plakaO: 0.56, plakaA: 0.62, amblem: ['fiat_taksi', 0.8, 0.93, '#b91c1c', '#ffffff'], aks: [-1.32, 1.28]};
  },
  // 🚘 1959 Cadillac: dev kuyruk yüzgeçleri, ikiz mermi stoplar, dörtlü farlar, bol krom
  klasik(Y){
    const L = 2.45, W = 0.98;
    Y.govde('boya', {aks: [-1.5, 1.4], kose: 0.07, R: 0.4,
      ust: [[-2.45, 0.8], [-2.3, 0.88], [-1.0, 0.92], [1.0, 0.92], [2.45, 0.76]],
      om: [[-2.45, 0.82], [-2.3, 0.88], [-1.0, 0.88], [0.7, 0.88], [1.5, 0.93], [2.45, 0.9]],
      gen: [[-2.45, 0.93], [-2.3, 0.97], [2.2, 0.97], [2.45, 0.92]]});
    Y.kabin({y0: 0.91, y1: 1.34, w0: 0.8, w1: 0.68, z: [[-0.92, 0.9], [-0.5, 1.3], [0, 1.34], [0.72, 1.32], [1.08, 0.92]], tavan: [-0.5, 0.86], tavanM: 0xf8fafc, aM: 'krom',
      direk: [[-0.9, -0.84, -0.5, -0.45, 'krom'], [0.78, 1.07, 0.52, 0.76, 0xf8fafc]]});
    // yüzgeçler
    [1, -1].forEach(s => {
      const x = s * 0.9, d = 0.055, p = [[0.55, 0.86], [2.5, 0.86], [2.5, 1.3], [2.38, 1.36], [1.6, 1.02]];
      const sag = p.map(v => [x + d - (v[1] - 0.86) * 0.08, v[1], v[0]]), sol = p.map(v => [x - d + (v[1] - 0.86) * 0.08, v[1], v[0]]);
      for(let i = 1; i < 4; i++){ Y.dort('boya', sag[0], sag[i], sag[i+1], sag[i+1]); Y.dort('boya', sol[0], sol[i+1], sol[i], sol[i]); }
      for(let i = 0; i < 5; i++){ const j = (i + 1) % 5; Y.dort('boya', sag[i], sol[i], sol[j], sag[j]); }
      [1.06, 1.18].forEach(y => { Y.ekle('stop', new THREE.ConeGeometry(0.05, 0.22, 8).rotateX(Math.PI / 2), x, y, 2.58); Y.disk('krom', 0.06, 0.06, x, y, 2.5); });
      Y.disk('krom', 0.13, 0.08, s * 0.74, 0.56, L); Y.disk('stop', 0.09, 0.09, s * 0.74, 0.56, L + 0.01);
    });
    Y.kutu('krom', 1.86, 0.3, 0.06, 0, 0.62, -L - 0.005); Y.kutu('izgara', 1.12, 0.26, 0.07, 0, 0.62, -L - 0.01);
    for(let r = 0; r < 4; r++) cizgiler(Y, 'krom', 11, 0.035, 0.035, 0.09, -0.5, 0.5, 0.53 + r * 0.06, -L - 0.015);
    Y.disk2('far', 0.085, 0.09, 0.66, 0.74, -L - 0.01); Y.disk2('far', 0.085, 0.09, 0.84, 0.74, -L - 0.01);
    [-L - 0.05, L + 0.02].forEach(z => Y.kutu('krom', 1.98, 0.15, 0.14, 0, 0.36, z)); Y.kure2('krom', 0.1, 0.09, 0.1, 0.42, 0.42, -L - 0.1);
    Y.kutu2('krom', 0.016, 0.03, 4.3, W - 0.005, 0.66, 0.05); Y.kutu('krom', 1.2, 0.12, 0.05, 0, 0.6, L); Y.kutu('krom', 0.03, 0.03, 1.2, 0, 0.93, -1.6);
    Y.kapilar(0.973, 0.32, 0.88, [-0.75, 0.62], 0.78, 'krom'); Y.ayna(0.86, 0.95, -0.72, 'krom');
    return {L: L + 0.1, W, ic: 0xf1f5f9, jant: 'klasik', plakaO: 0.36, plakaA: 0.42, amblem: ['cadillac', 0.84, 0.72, '#831843', '#fde047'], aks: [-1.5, 1.4]};
  },
  // 🚐 Vito: kısa eğimli burun, yüksek düz tavan, koyu yan camlar
  minibus(Y){
    const L = 2.3, W = 0.98;
    Y.govde('boya', {aks: [-1.48, 1.4], kose: 0.08, 
      ust: [[-2.3, 0.78], [-2.2, 0.92], [-1.62, 1.1], [2.22, 1.1], [2.3, 1.08]],
      gen: [[-2.3, 0.76], [-2.15, 0.88], [-1.8, 0.97], [2.2, 0.98], [2.3, 0.95]]});
    Y.kabin({y0: 1.08, y1: 1.88, w0: 0.92, w1: 0.8, z: [[-1.72, 1.07], [-0.95, 1.8], [-0.6, 1.87], [2.1, 1.88], [2.26, 1.08]], tavan: [-0.95, 2.13],
      direk: [[-1.7, -1.56, -0.95, -0.86], [-0.62, -0.5, -0.62, -0.5], [0.62, 0.7, 0.62, 0.7], [2.0, 2.25, 1.9, 2.1]]});
    Y.kutu2('boya', 0.03, 0.12, 3.0, 0.835, 1.77, 0.6); Y.kutu2('boya', 0.08, 0.72, 0.03, 0.8, 1.45, 2.2, -0.2);
    Y.kutu('izgara', 0.96, 0.2, 0.08, 0, 0.74, -L); yatay(Y, 'krom', 3, 0.98, 0.022, 0.09, 0.68, 0.8, -L - 0.005);
    Y.disk('krom', 0.11, 0.1, 0, 0.74, -L - 0.01); Y.disk('izgara', 0.09, 0.1, 0, 0.74, -L - 0.015);
    Y.yama2('izgara', -1, [0.52, 0.66, 0.81], [0.94, 0.72, 0.98]); Y.yama2('far', -1, [0.55, 0.69, 0.785], [0.915, 0.75, 0.94], 0.018);
    Y.kutu('trim', 1.5, 0.22, 0.1, 0, 0.4, -L + 0.01); Y.disk2('far', 0.05, 0.1, 0.62, 0.4, -L + 0.02);
    Y.yama2('stop', 1, [0.8, 0.58, 0.95], [0.94, 0.58, 0.95]); Y.kutu('trim', 1.9, 0.18, 0.1, 0, 0.4, L); Y.kutu('trim', 0.015, 0.55, 0.02, 0, 0.77, L);
    Y.kutu2('trim', 0.02, 0.03, 1.7, W - 0.005, 1.04, 1.2); Y.kapilar(0.975, 0.34, 1.05, [-1.0, -0.5, 0.66], 0.92); Y.ayna(0.95, 1.18, -1.3, 'trim');
    return {L, W, jant: 'bes', plakaO: 0.4, plakaA: 0.68, amblem: null, aks: [-1.48, 1.4]};
  },
  // 🛻 Raptor: çift kabin, açık kasa, dev siyah ızgara, geniş çamurluklar
  pickup(Y){
    const L = 2.45, W = 1.0;
    Y.govde('boya', {aks: [-1.55, 1.5], kose: 0.06, R: 0.47, alt: 0.4,
      ust: [[-2.45, 1.0], [-2.38, 1.08], [-1.05, 1.15], [0.75, 1.13], [2.45, 1.13]],
      gen: [[-2.45, 0.86], [-2.3, 0.94], [-1.9, 0.98], [2.4, 0.98], [2.45, 0.96]]});
    Y.kabin({y0: 1.13, y1: 1.66, w0: 0.86, w1: 0.72, z: [[-1.08, 1.12], [-0.55, 1.6], [-0.1, 1.66], [0.62, 1.64], [0.8, 1.13]], tavan: [-0.55, 0.66],
      direk: [[-1.06, -0.96, -0.55, -0.46], [-0.08, 0.02, -0.08, 0.02, 'trim'], [0.62, 0.79, 0.52, 0.64]]});
    Y.kutu('izgara', 1.62, 0.02, 1.5, 0, 1.145, 1.62); Y.kutu2('boya', 0.13, 0.1, 1.62, 0.89, 1.16, 1.64); Y.kutu('boya', 1.86, 0.1, 0.1, 0, 1.16, L - 0.05);
    Y.kutu2('trim', 0.07, 0.48, 0.07, 0.7, 1.36, 0.95); Y.kutu('trim', 1.47, 0.07, 0.07, 0, 1.6, 0.95); Y.kutu2('trim', 0.06, 0.06, 0.8, 0.72, 1.38, 1.28, 0.6);
    [-0.45, -0.15, 0.15, 0.45].forEach(x => Y.disk('far', 0.07, 0.08, x, 1.68, 0.92));
    Y.kutu('izgara', 1.24, 0.34, 0.08, 0, 0.86, -L - 0.005); Y.kutu('trim', 1.26, 0.09, 0.1, 0, 0.9, -L - 0.012); cizgiler(Y, 'trim', 9, 0.02, 0.32, 0.1, -0.54, 0.54, 0.86, -L - 0.005);
    [-0.22, 0, 0.22].forEach(x => Y.kutu(0xf59e0b, 0.08, 0.025, 0.1, x, 1.01, -L - 0.008));
    Y.yama2('izgara', -1, [0.6, 0.72, 0.97], [0.95, 0.72, 1.0]); Y.yama2('far', -1, [0.66, 0.82, 0.9], [0.84, 0.82, 0.91], 0.018); Y.yama2('far', -1, [0.88, 0.74, 0.98], [0.935, 0.74, 0.99], 0.018); Y.yama2('far', -1, [0.66, 0.945, 0.965], [0.93, 0.955, 0.985], 0.018);
    Y.kutu('trim', 1.75, 0.22, 0.18, 0, 0.56, -L - 0.02); Y.kutu('krom', 0.9, 0.12, 0.12, 0, 0.45, -L - 0.04, 0.5);
    [-1.55, 1.5].forEach(a => { for(let k = 0; k < 7; k++){ const t = Math.PI * (k + 0.5) / 7; Y.kutu2('trim', 0.1, 0.09, 0.24, 0.98, 0.38 + Math.sin(t) * 0.5, a - Math.cos(t) * 0.5, t - Math.PI / 2); } });
    Y.kutu2('trim', 0.18, 0.06, 1.9, 0.96, 0.4, 0); Y.yama2('stop', 1, [0.8, 0.7, 1.0], [0.955, 0.7, 1.0]); Y.kutu('trim', 1.85, 0.16, 0.14, 0, 0.55, L + 0.03);
    Y.kapilar(0.978, 0.46, 1.1, [-1.0, -0.06, 0.78], 0.98, 'trim'); Y.ayna(0.93, 1.2, -0.85, 'trim');
    return {L: L + 0.07, W, jant: 'kalin', teker: 1.14, plakaO: 0.56, plakaA: 0.75, amblem: ['ford_raptor', 0.9, 0.95, '#111827', '#f97316'], aks: [-1.55, 1.5]};
  },
  // 🚙 Range Rover: yüzen siyah tavan, düz omuz çizgisi, yan solungaçlar
  suv(Y){
    const L = 2.38, W = 0.98;
    Y.govde('boya', {aks: [-1.48, 1.42], kose: 0.07, R: 0.45, alt: 0.34,
      ust: [[-2.38, 0.95], [-2.28, 1.07], [-1.05, 1.13], [2.2, 1.15], [2.38, 1.08]],
      gen: [[-2.38, 0.78], [-2.22, 0.9], [-1.9, 0.97], [2.1, 0.97], [2.38, 0.86]]});
    Y.kabin({y0: 1.12, y1: 1.7, w0: 0.87, w1: 0.72, z: [[-1.12, 1.11], [-0.48, 1.64], [0, 1.7], [1.75, 1.66], [2.18, 1.14]], tavan: [-0.48, 1.86], tavanM: 'trim', aM: 'trim',
      direk: [[-1.1, -1.0, -0.48, -0.4, 'trim'], [0.05, 0.13, 0.05, 0.12, 'trim'], [1.0, 1.08, 1.0, 1.06, 'trim'], [2.05, 2.17, 1.68, 1.78, 'trim']]});
    Y.kutu('trim', 1.32, 0.05, 0.3, 0, 1.66, 1.85, 0.08);
    Y.kutu('krom', 1.0, 0.18, 0.08, 0, 0.9, -L); Y.kutu('izgara', 0.96, 0.14, 0.09, 0, 0.9, -L - 0.003); yatay(Y, 'krom', 3, 0.94, 0.012, 0.1, 0.86, 0.94, -L - 0.004);
    Y.yama2('izgara', -1, [0.51, 0.82, 0.96], [0.95, 0.84, 1.0]); Y.yama2('far', -1, [0.53, 0.925, 0.95], [0.94, 0.955, 0.985], 0.018); [[0.56, 0.67], [0.71, 0.82]].forEach(([a, b]) => Y.yama2('far', -1, [a, 0.84, 0.905], [b, 0.85, 0.92], 0.018));
    Y.kutu('izgara', 1.2, 0.2, 0.08, 0, 0.56, -L); Y.kutu('krom', 0.9, 0.05, 0.1, 0, 0.42, -L);
    for(let i = 0; i < 3; i++) Y.kutu2('krom', 0.02, 0.4, 0.035, W - 0.005, 0.82, -0.94 + i * 0.07); Y.kutu2('krom', 0.02, 0.035, 1.9, W - 0.005, 0.52, 0.1);
    Y.yama2('stop', 1, [0.74, 0.72, 0.98], [0.9, 0.72, 0.98]); Y.kutu('trim', 1.4, 0.07, 0.06, 0, 0.98, L + 0.0); Y.kutu('trim', 1.5, 0.2, 0.08, 0, 0.5, L); Y.kutu2('krom', 0.2, 0.06, 0.1, 0.5, 0.44, L + 0.01);
    Y.kapilar(0.975, 0.42, 1.08, [-0.72, 0.1, 1.02], 1.0); Y.ayna(0.93, 1.2, -0.85);
    return {L, W, jant: 'cok', teker: 1.08, plakaO: 0.6, plakaA: 0.78, amblem: ['rangerover', 1.0, 1.07, '#1e293b', '#f8fafc'], aks: [-1.48, 1.42]};
  },
  // 🏎️ 911 GT3 RS: yuvarlak farlar, kabarık çamurluk, arkaya akan tavan, dev kuğu boynu kanat
  spor(Y){
    const L = 2.18, W = 1.0;
    Y.govde('boya', {aks: [-1.3, 1.22], kose: 0.17,
      ust: [[-2.18, 0.5], [-2.05, 0.62], [-1.6, 0.72], [-0.95, 0.84], [0.9, 0.9], [1.7, 0.86], [2.1, 0.74], [2.18, 0.62]],
      om: [[-2.18, 0.48], [-2.05, 0.64], [-1.75, 0.78], [-1.3, 0.84], [-0.8, 0.8], [0.5, 0.8], [1.2, 0.88], [1.8, 0.8], [2.18, 0.58]],
      gen: [[-2.18, 0.66], [-2.0, 0.82], [-1.65, 0.92], [-1.25, 0.95], [-0.4, 0.9], [0.5, 0.91], [1.0, 0.99], [1.5, 1.0], [2.0, 0.9], [2.18, 0.76]]});
    Y.kabin({y0: 0.82, y1: 1.27, w0: 0.78, w1: 0.56, z: [[-0.98, 0.82], [-0.3, 1.23], [0.05, 1.27], [0.5, 1.22], [1.1, 1.05], [1.75, 0.84]], tavan: [-0.3, 0.62],
      direk: [[-0.96, -0.86, -0.3, -0.22], [0.2, 0.26, 0.18, 0.24, 'trim'], [0.75, 1.76, 0.5, 0.9]]});
    for(let i = 0; i < 4; i++) Y.kutu('trim', 0.8, 0.02, 0.07, 0, 1.035 - i * 0.052, 1.22 + i * 0.16, 0.3);
    Y.halka2('krom', -1, 0.64, 0.645, 0.12, 0.15, 0.012); Y.halka2('far', -1, 0.64, 0.645, 0, 0.122, 0.012, 0.03); [[0.6, 0.61], [0.68, 0.61], [0.6, 0.685], [0.68, 0.685]].forEach(([x, y]) => Y.halka2('krom', -1, x, y, 0.014, 0.026, 0.045));
    Y.kutu('izgara', 0.9, 0.16, 0.1, 0, 0.36, -L + 0.0); Y.yama2('izgara', -1, [0.47, 0.28, 0.43], [0.84, 0.3, 0.44]); Y.yama2('far', -1, [0.5, 0.445, 0.468], [0.84, 0.46, 0.485], 0.014); Y.kutu('trim', 1.75, 0.03, 0.3, 0, 0.23, -L + 0.06);
    Y.kutu2('izgara', 0.3, 0.02, 0.26, 0.24, 0.72, -1.62, 0.17); for(let i = 0; i < 3; i++) Y.kutu2('trim', 0.2, 0.02, 0.05, 0.68, 0.845, -1.42 + i * 0.1);
    Y.yama2('stop', 1, [0, 0.655, 0.69], [0.5, 0.655, 0.69]); Y.yama2('stop', 1, [0.5, 0.65, 0.695], [0.9, 0.62, 0.71]);
    Y.kutu('trim', 1.3, 0.18, 0.1, 0, 0.32, L - 0.02); Y.disk2('krom', 0.065, 0.16, 0.09, 0.36, L + 0.0);
    // kanat
    Y.kutu('trim', 1.8, 0.035, 0.36, 0, 1.36, 1.95, 0.08); Y.kutu('trim', 1.8, 0.03, 0.12, 0, 1.42, 2.15, 0.35); Y.kutu2('trim', 0.03, 0.2, 0.42, 0.9, 1.34, 1.97);
    Y.kutu2('trim', 0.03, 0.52, 0.1, 0.45, 1.13, 1.86, 0.25); Y.kutu2('trim', 0.03, 0.05, 0.22, 0.45, 1.39, 1.86);
    Y.kutu2('izgara', 0.03, 0.18, 0.12, 0.965, 0.66, 0.82); Y.kutu2('trim', 0.06, 0.06, 1.5, 0.9, 0.25, 0);
    Y.kapilar(0.912, 0.32, 0.78, [-0.72, 0.42], 0.68); Y.ayna(0.84, 0.92, -0.68, 'trim');
    return {L, W: 0.98, jant: 'cok', jantRenk: null, plakaO: 0.36, plakaA: 0.52, amblem: ['porsche', 0.0, 0.62, '#111827', '#facc15'], aks: [-1.3, 1.22], kanat: true, serit: null};
  },
  // 🏎️ Ferrari F8: dikey L farlar, alçak burun, yan hava girişi, 4 yuvarlak stop
  ferrari(Y){
    const L = 2.24;
    Y.govde('boya', {aks: [-1.34, 1.26], kose: 0.15,
      ust: [[-2.24, 0.42], [-2.1, 0.54], [-1.5, 0.68], [-0.9, 0.78], [0.8, 0.88], [1.6, 0.86], [2.14, 0.82], [2.24, 0.74]],
      om: [[-2.24, 0.4], [-2.1, 0.54], [-1.75, 0.72], [-1.34, 0.8], [-0.8, 0.74], [0.3, 0.76], [1.0, 0.89], [1.5, 0.88], [2.24, 0.76]],
      gen: [[-2.24, 0.62], [-2.05, 0.82], [-1.7, 0.94], [-1.3, 0.97], [-0.4, 0.9], [0.3, 0.92], [0.9, 1.0], [1.5, 1.0], [2.05, 0.94], [2.24, 0.84]]});
    Y.kabin({y0: 0.8, y1: 1.18, w0: 0.78, w1: 0.55, z: [[-1.1, 0.78], [-0.25, 1.15], [0.05, 1.18], [0.45, 1.14], [1.72, 0.87]], tavan: [-0.25, 0.5],
      direk: [[-1.08, -0.98, -0.25, -0.17], [0.42, 1.7, 0.3, 0.8]]});
    Y.kutu('stop2', 0.44, 0.03, 0.56, 0, 1.065, 1.0, 0.21); for(let i = 0; i < 5; i++) Y.kutu('trim', 0.66, 0.02, 0.05, 0, 1.142 - i * 0.043, 0.68 + i * 0.2, 0.21);
    Y.kutu2('izgara', 0.13, 0.05, 0.62, 0.72, 0.69, -1.72, -0.3, -0.22); Y.kutu2('far', 0.06, 0.04, 0.5, 0.735, 0.712, -1.74, -0.3, -0.22); Y.yama2('far', -1, [0.56, 0.535, 0.565], [0.82, 0.575, 0.61], 0.014);
    Y.kutu('izgara', 0.62, 0.03, 0.12, 0, 0.6, -1.95, -0.2); Y.kutu('izgara', 0.7, 0.13, 0.12, 0, 0.33, -L + 0.02); Y.yama2('izgara', -1, [0.42, 0.27, 0.39], [0.84, 0.28, 0.43]); Y.kutu('trim', 1.6, 0.03, 0.24, 0, 0.22, -L + 0.08);
    Y.kutu2('izgara', 0.05, 0.24, 0.3, 0.955, 0.68, 0.62, 0.35); Y.kutu2('trim', 0.02, 0.05, 1.2, 0.905, 0.42, 0.0, 0.08);
    [0.5, 0.71].forEach(x => { Y.disk2('krom', 0.105, 0.08, x, 0.68, L + 0.0); Y.disk2('stop', 0.088, 0.09, x, 0.68, L + 0.005); });
    Y.kutu('izgara', 1.5, 0.07, 0.06, 0, 0.55, L); Y.kutu('trim', 1.4, 0.2, 0.1, 0, 0.32, L); Y.disk2('krom', 0.07, 0.14, 0.5, 0.42, L + 0.03); cizgiler(Y, 'izgara', 5, 0.025, 0.18, 0.16, -0.3, 0.3, 0.28, L + 0.02);
    Y.kutu('boya', 1.6, 0.04, 0.16, 0, 0.87, L - 0.06, -0.25); Y.kutu2('trim', 0.05, 0.05, 1.6, 0.9, 0.24, 0);
    Y.kapilar(0.915, 0.3, 0.72, [-0.75, 0.34], 0.64); Y.ayna(0.86, 0.9, -0.72);
    return {L, W: 0.99, ic: 0x9a6b43, jant: 'bes', plakaO: 0.36, plakaA: 0.46, amblem: ['ferrari', 0.0, 0.76, '#facc15', '#111827'], aks: [-1.34, 1.26]};
  },
  // 🏎️ Lamborghini: kama profil, Y farlar, dev hava girişleri, motor panjurları
  lambo(Y){
    const L = 2.3;
    Y.govde('boya', {aks: [-1.36, 1.28], kose: 0.09,
      ust: [[-2.3, 0.4], [-2.2, 0.47], [-1.05, 0.76], [0.7, 0.88], [1.5, 0.86], [2.2, 0.84], [2.3, 0.78]],
      om: [[-2.3, 0.4], [-2.2, 0.48], [-1.7, 0.66], [-1.3, 0.76], [-0.8, 0.72], [0.4, 0.76], [0.9, 0.9], [1.5, 0.92], [2.3, 0.8]],
      gen: [[-2.3, 0.72], [-2.1, 0.9], [-1.75, 0.98], [-1.2, 0.98], [-0.5, 0.9], [0.4, 0.92], [0.75, 1.03], [1.8, 1.03], [2.3, 0.9]]});
    Y.kabin({y0: 0.78, y1: 1.13, w0: 0.76, w1: 0.5, z: [[-1.15, 0.74], [-0.15, 1.12], [0.15, 1.13], [0.45, 1.1], [1.75, 0.86]], tavan: [-0.15, 0.48],
      direk: [[-1.13, -1.03, -0.15, -0.07, 'trim'], [0.3, 1.72, 0.2, 0.62]], aM: 'trim'});
    for(let i = 0; i < 5; i++) Y.kutu('trim', 0.86 - i * 0.05, 0.025, 0.2, 0, 1.1 - i * 0.04, 0.62 + i * 0.25, 0.05);
    Y.yama2('izgara', -1, [0.73, 0.25, 0.37], [0.94, 0.27, 0.45]);
    // Y farlar
    [1, -1].forEach(s => { Y.kutu('izgara', 0.32, 0.03, 0.32, s * 0.73, 0.555, -1.98, -0.27, s * 0.35);
      Y.kutu('far', 0.035, 0.03, 0.26, s * 0.72, 0.565, -2.02, -0.27, s * 0.2); Y.kutu('far', 0.03, 0.03, 0.2, s * 0.79, 0.618, -1.86, -0.27, s * -0.7); Y.kutu('far', 0.03, 0.03, 0.2, s * 0.66, 0.62, -1.85, -0.27, s * 0.75);
      // köşeli ön hava girişleri
      Y.dort('izgara', [s * 0.2, 0.24, -L - 0.012], [s * 0.72, 0.24, -L - 0.004], [s * 0.72, 0.37, -L - 0.004], [s * 0.36, 0.37, -L - 0.012]);
      // yan hava girişi (üçgen)
      Y.dort('izgara', [s * 0.945, 0.36, 0.3], [s * 1.035, 0.36, 0.76], [s * 1.02, 0.8, 0.86], [s * 0.945, 0.7, 0.5]);
      // Y stoplar
      Y.kutu('stop', 0.2, 0.035, 0.05, s * 0.52, 0.66, L + 0.01); Y.kutu('stop', 0.16, 0.035, 0.05, s * 0.68, 0.7, L + 0.005, 0, 0, s * 0.6); Y.kutu('stop', 0.16, 0.035, 0.05, s * 0.68, 0.62, L + 0.005, 0, 0, s * -0.6);
    });
    Y.kutu('izgara', 1.5, 0.22, 0.04, 0, 0.66, L); Y.kutu('trim', 1.5, 0.24, 0.1, 0, 0.34, L); cizgiler(Y, 'izgara', 6, 0.03, 0.22, 0.2, -0.5, 0.5, 0.28, L + 0.05);
    Y.disk2('krom', 0.09, 0.14, 0.12, 0.5, L + 0.02, 1, 6); Y.disk2('izgara', 0.065, 0.15, 0.12, 0.5, L + 0.025, 1, 6);
    Y.kutu('trim', 1.75, 0.03, 0.24, 0, 0.21, -L + 0.06); Y.kutu2('trim', 0.08, 0.06, 1.6, 0.92, 0.23, 0);
    Y.kutu('trim', 1.8, 0.035, 0.32, 0, 1.12, L - 0.18, 0.1); Y.kutu2('trim', 0.03, 0.16, 0.36, 0.9, 1.09, L - 0.18); Y.kutu2('trim', 0.04, 0.3, 0.18, 0.35, 0.98, L - 0.2, 0.2);
    Y.kapilar(0.915, 0.3, 0.7, [-0.72, 0.28], 0.6); Y.ayna(0.9, 0.86, -0.75);
    return {L, W: 1.02, jant: 'bes', plakaO: 0.3, plakaA: 0.4, amblem: ['lambo', 0.0, 0.74, '#111827', '#facc15'], aks: [-1.36, 1.28], kanat: true, teker: 1.02};
  },
  // 👑 Bugatti: at nalı ızgara, yanlarda büyük C kavisi, orta sırt çizgisi, iki renk
  bugatti(Y){
    const L = 2.24;
    const o = {aks: [-1.36, 1.3], kose: 0.18,
      ust: [[-2.24, 0.58], [-2.12, 0.68], [-1.5, 0.77], [-0.9, 0.86], [0.8, 0.92], [1.7, 0.88], [2.15, 0.8], [2.24, 0.68]],
      om: [[-2.24, 0.5], [-2.1, 0.62], [-1.7, 0.78], [-1.3, 0.83], [-0.8, 0.8], [0.4, 0.82], [1.1, 0.92], [1.7, 0.86], [2.24, 0.68]],
      gen: [[-2.24, 0.68], [-2.05, 0.86], [-1.7, 0.96], [-1.2, 0.98], [-0.4, 0.93], [0.4, 0.95], [1.0, 1.03], [1.6, 1.02], [2.1, 0.94], [2.24, 0.84]]};
    Y.govde('boya', o);
    Y.kabin({y0: 0.85, y1: 1.21, w0: 0.78, w1: 0.55, z: [[-0.98, 0.83], [-0.25, 1.18], [0.05, 1.21], [0.45, 1.18], [1.2, 1.02], [1.85, 0.86]], tavan: [-0.25, 0.5],
      direk: [[-0.96, -0.86, -0.25, -0.17], [0.55, 1.84, 0.36, 1.0, 'koyu']]});
    // arka motor kapağı koyu renk
    Y.orgu('koyu', [0.5, 1.2, 1.72, 2.1], z => { const y = cizgide([[0.5, 1.185], [1.2, 1.045], [1.72, 0.91], [2.1, 0.83]], z); return [[0.74, y - 0.12], [0.45, y], [0, y + 0.03]]; }, true);
    const sirt = [[-0.2, 1.215], [0.05, 1.25], [0.45, 1.235], [1.2, 1.095], [1.72, 0.96], [2.12, 0.875]];
    for(let i = 1; i < sirt.length; i++){ const [z1, y1] = sirt[i-1], [z2, y2] = sirt[i]; Y.dort('krom', [-0.022, y1, z1], [-0.022, y2, z2], [0.022, y2, z2], [0.022, y1, z1]); }
    Y.kutu('krom', 0.03, 0.02, 1.3, 0, 0.825, -1.5, -0.13);
    // C kavisi: tavan kenarından kapı arkasına, oradan marşpiyele
    const c = [[-0.95, 0.88], [-0.6, 1.02], [-0.25, 1.13], [0.2, 1.15]];
    for(let k = 0; k <= 10; k++){ const t = Math.PI * k / 10; c.push([0.35 + Math.sin(t) * 0.42, 0.74 + Math.cos(t) * 0.4]); }
    c.push([-0.3, 0.33], [-0.8, 0.33]);
    const cx = y => y > 0.84 ? 0.81 - (y - 0.84) * 0.6 : 0.99 - Math.max(0, y - 0.7) * 1.2;
    [1, -1].forEach(s => { for(let i = 1; i < c.length; i++){
        const [z1, y1] = c[i-1], [z2, y2] = c[i], u = Math.hypot(z2 - z1, y2 - y1), dz = (y2 - y1) / u * 0.022, dy = -(z2 - z1) / u * 0.022;
        const n = (z, y, k) => [s * (cx(y) + 0.012), y + k * dy, z + k * dz];
        Y.dort('krom', n(z1, y1, -1), n(z2, y2, -1), n(z2, y2, 1), n(z1, y1, 1));
      }
      Y.kutu('izgara', 0.03, 0.34, 0.16, s * 0.968, 0.58, 0.6); });
    // at nalı ızgara
    Y.disk('krom', 0.21, 0.12, 0, 0.5, -L + 0.0); Y.kutu('krom', 0.42, 0.2, 0.12, 0, 0.4, -L); Y.disk('izgara', 0.175, 0.13, 0, 0.5, -L - 0.005); Y.kutu('izgara', 0.35, 0.19, 0.13, 0, 0.405, -L - 0.005);
    Y.yama2('izgara', -1, [0.26, 0.28, 0.44], [0.84, 0.28, 0.5]); Y.kutu('trim', 1.6, 0.03, 0.22, 0, 0.23, -L + 0.06);
    Y.yama2('izgara', -1, [0.38, 0.565, 0.645], [0.88, 0.6, 0.7]); for(let i = 0; i < 4; i++) Y.yama2('far', -1, [0.41 + i * 0.112, 0.583 + i * 0.008, 0.633 + i * 0.012], [0.495 + i * 0.112, 0.589 + i * 0.008, 0.642 + i * 0.012], 0.02);
    Y.kutu('izgara', 1.6, 0.2, 0.06, 0, 0.62, L - 0.005); Y.kutu('stop', 1.66, 0.03, 0.08, 0, 0.7, L); Y.kutu('trim', 1.5, 0.2, 0.1, 0, 0.32, L); Y.disk2('krom', 0.08, 0.14, 0.09, 0.42, L + 0.03);
    Y.kutu('koyu', 1.7, 0.035, 0.24, 0, 0.92, L - 0.12, -0.1); Y.kutu2('trim', 0.05, 0.06, 1.6, 0.93, 0.24, 0);
    Y.kapilar(0.94, 0.32, 0.78, [-0.75], 0.68); Y.ayna(0.88, 0.94, -0.68);
    return {L, W: 1.0, jant: 'cok', plakaO: 0.3, plakaA: 0.5, amblem: ['bugatti', 0.63, 0.56, '#b91c1c', '#ffffff'], aks: [-1.36, 1.3]};
  },
  // ⚡ Togg: yüksek elektrikli SUV, kapalı burun, boydan ışık, dikey krom çizgiler
  elektrikli(Y){
    const L = 2.26, W = 0.97;
    Y.govde('boya', {aks: [-1.42, 1.4], kose: 0.12, R: 0.45, alt: 0.3,
      ust: [[-2.26, 0.86], [-2.14, 0.98], [-1.7, 1.04], [-1.15, 1.09], [1.6, 1.15], [2.15, 1.12], [2.26, 1.02]],
      gen: [[-2.26, 0.74], [-2.1, 0.87], [-1.75, 0.95], [0, 0.94], [1.4, 0.97], [2.05, 0.91], [2.26, 0.78]]});
    Y.kabin({y0: 1.08, y1: 1.62, w0: 0.83, w1: 0.65, z: [[-1.25, 1.07], [-0.42, 1.56], [0.1, 1.62], [1.1, 1.55], [2.0, 1.15]], tavan: [-0.42, 1.25], tavanM: 'trim',
      direk: [[-1.23, -1.12, -0.42, -0.33], [0.05, 0.13, 0.05, 0.12, 'trim'], [0.98, 1.06, 0.96, 1.03, 'trim'], [1.6, 1.99, 1.2, 1.34]]});
    Y.kutu('far', 1.1, 0.03, 0.08, 0, 0.87, -L); Y.yama2('izgara', -1, [0.5, 0.75, 0.875], [0.92, 0.79, 0.95]); Y.yama2('far', -1, [0.5, 0.85, 0.872], [0.91, 0.895, 0.94], 0.018); [[0.55, 0.62], [0.68, 0.75]].forEach(([a, b]) => Y.yama2('far', -1, [a, 0.78, 0.83], [b, 0.785, 0.84], 0.018));
    Y.kutu('izgara', 1.16, 0.27, 0.07, 0, 0.6, -L); for(let i = 0; i < 13; i++) Y.kutu('krom', 0.02, 0.23 - Math.abs(i - 6) * 0.012, 0.08, -0.51 + i * 0.085, 0.6, -L - 0.005);
    Y.kutu('trim', 1.4, 0.1, 0.1, 0, 0.36, -L + 0.02);
    [-1.42, 1.4].forEach(a => { for(let k = 0; k < 7; k++){ const t = Math.PI * (k + 0.5) / 7; Y.kutu2('trim', 0.03, 0.08, 0.22, 0.95, 0.38 + Math.sin(t) * 0.47, a - Math.cos(t) * 0.47, t - Math.PI / 2); } });
    Y.kutu2('trim', 0.04, 0.15, 1.9, 0.935, 0.38, 0); Y.yama2('stop', 1, [0, 0.88, 0.92], [0.5, 0.88, 0.92]); Y.yama2('stop', 1, [0.5, 0.86, 0.94], [0.87, 0.85, 0.95]); Y.kutu('trim', 1.4, 0.24, 0.08, 0, 0.46, L); Y.kutu('trim', 1.18, 0.05, 0.3, 0, 1.545, 1.24, 0.12);
    Y.kapilar(0.945, 0.46, 1.04, [-0.85, 0.09, 1.0], 0.96, 'krom'); Y.ayna(0.9, 1.15, -0.95);
    return {L, W, jant: 'bes', teker: 1.06, plakaO: 0.42, plakaA: 0.72, amblem: ['togg', 0.76, 0.86, '#0284c7', '#ffffff'], aks: [-1.42, 1.4]};
  },
  // 🖤 Phantom: tapınak ızgara, upuzun kaput, gümüş kaput, dik ve heybetli
  luks(Y){
    const L = 2.55, W = 0.98;
    Y.govde('boya', {aks: [-1.68, 1.5], kose: 0.07, R: 0.44, alt: 0.28,
      ust: [[-2.55, 0.98], [-2.48, 1.04], [-0.85, 1.1], [1.5, 1.08], [2.4, 1.0], [2.55, 0.9]],
      gen: [[-2.55, 0.86], [-2.42, 0.94], [-2.1, 0.97], [1.8, 0.97], [2.35, 0.9], [2.55, 0.8]]});
    Y.kabin({y0: 1.07, y1: 1.64, w0: 0.84, w1: 0.68, z: [[-0.92, 1.06], [-0.4, 1.58], [0.1, 1.64], [1.15, 1.6], [1.78, 1.07]], tavan: [-0.4, 1.2],
      direk: [[-0.9, -0.8, -0.4, -0.31], [0.12, 0.2, 0.12, 0.18, 'trim'], [1.1, 1.77, 0.92, 1.18]]});
    Y.orgu('gumus', [-2.5, -1.7, -0.86], z => { const y = cizgide([[-2.55, 0.98], [-2.48, 1.04], [-0.85, 1.1]], z) + 0.012; return [[0.5, y - 0.01], [0, y + 0.012]]; }, true);
    Y.kutu('krom', 0.74, 0.56, 0.12, 0, 0.78, -L - 0.03); Y.kutu('krom', 0.8, 0.05, 0.16, 0, 1.07, -L - 0.03); Y.kutu('izgara', 0.66, 0.48, 0.12, 0, 0.77, -L - 0.04); cizgiler(Y, 'krom', 13, 0.022, 0.48, 0.13, -0.31, 0.31, 0.77, -L - 0.045);
    Y.kutu('krom', 0.03, 0.12, 0.05, 0, 1.14, -L + 0.02, 0.3); Y.kutu('krom', 0.12, 0.05, 0.03, 0, 1.17, -L + 0.05, 0.3);
    Y.kutu2('krom', 0.34, 0.16, 0.08, 0.64, 0.86, -L + 0.02, 0, 0.12); Y.kutu2('far', 0.3, 0.12, 0.08, 0.64, 0.86, -L + 0.01, 0, 0.12); Y.kutu('izgara', 1.2, 0.13, 0.08, 0, 0.4, -L); Y.kutu('krom', 1.5, 0.03, 0.09, 0, 0.5, -L);
    Y.kutu2('krom', 0.02, 0.03, 2.2, W - 0.008, 0.42, -0.09); Y.kutu2('krom', 0.02, 0.02, 2.5, 0.85, 1.075, 0.4);
    Y.yama2('krom', 1, [0.58, 0.64, 0.86], [0.8, 0.64, 0.86]); Y.yama2('stop', 1, [0.61, 0.67, 0.83], [0.77, 0.67, 0.83], 0.018); Y.kutu('krom', 1.4, 0.03, 0.08, 0, 0.5, L); Y.kutu2('krom', 0.24, 0.07, 0.08, 0.5, 0.36, L);
    Y.kapilar(0.973, 0.34, 1.02, [-0.68, 0.16, 1.02], 0.92, 'krom'); Y.ayna(0.9, 1.14, -0.65);
    return {L, W, ic: 0xb08968, jant: 'bes', teker: 1.08, plakaO: 0.42, plakaA: 0.64, amblem: ['rr', 1.07, 0.9, '#0f172a', '#cbd5e1'], aks: [-1.68, 1.5]};
  },
  // 🛡️ G63: dümdüz kutu, yuvarlak farlar, çamurluk üstü sinyal, arkada stepne
  gwagon(Y){
    const L = 2.22, W = 0.95;
    Y.govde('boya', {aks: [-1.42, 1.4], kose: 0.025, R: 0.46, alt: 0.4,
      ust: [[-2.22, 1.14], [-2.18, 1.17], [-0.95, 1.19], [2.2, 1.19], [2.22, 1.18]], gen: [[-2.22, 0.88], [2.22, 0.88]]});
    Y.kabin({y0: 1.18, y1: 1.88, w0: 0.85, w1: 0.77, z: [[-0.98, 1.17], [-0.72, 1.82], [-0.4, 1.87], [2.05, 1.88], [2.2, 1.18]], tavan: [-0.72, 2.08],
      direk: [[-0.97, -0.87, -0.72, -0.62], [0.05, 0.17, 0.05, 0.17], [0.98, 1.1, 0.98, 1.1], [2.0, 2.19, 1.9, 2.06]]});
    Y.kutu2('boya', 0.03, 0.12, 2.7, 0.79, 1.77, 0.68); Y.kutu('boya', 1.55, 0.1, 0.04, 0, 1.8, 2.11);
    Y.kutu('izgara', 0.86, 0.34, 0.06, 0, 0.9, -L - 0.005); cizgiler(Y, 'krom', 15, 0.018, 0.32, 0.075, -0.39, 0.39, 0.9, -L - 0.008); Y.kutu('krom', 0.9, 0.02, 0.07, 0, 1.08, -L - 0.005);
    Y.disk('krom', 0.12, 0.09, 0, 0.9, -L - 0.01); Y.disk('izgara', 0.095, 0.095, 0, 0.9, -L - 0.015);
    Y.disk2('krom', 0.165, 0.08, 0.65, 0.9, -L); Y.disk2('far', 0.14, 0.09, 0.65, 0.9, -L - 0.005); Y.disk2('izgara', 0.06, 0.095, 0.65, 0.9, -L - 0.01);
    Y.kutu2('trim', 0.15, 0.07, 0.24, 0.76, 1.21, -1.98); Y.kutu2(0xf59e0b, 0.12, 0.06, 0.16, 0.76, 1.225, -2.0);
    Y.kutu('boya', 1.86, 0.26, 0.2, 0, 0.56, -L - 0.03); Y.kutu('izgara', 1.0, 0.13, 0.21, 0, 0.56, -L - 0.035); Y.kutu2('izgara', 0.26, 0.15, 0.21, 0.72, 0.56, -L - 0.035);
    [-1.42, 1.4].forEach(a => { for(let k = 0; k < 7; k++){ const t = Math.PI * (k + 0.5) / 7; Y.kutu2('boya', 0.14, 0.09, 0.24, 0.92, 0.38 + Math.sin(t) * 0.49, a - Math.cos(t) * 0.49, t - Math.PI / 2); } });
    Y.kutu2('trim', 0.03, 0.07, 3.9, 0.885, 0.92, 0.0); Y.kutu2('krom', 0.035, 0.02, 3.9, 0.886, 0.92, 0.0); Y.kutu2('krom', 0.12, 0.05, 1.7, 0.93, 0.42, 0); Y.disk2('krom', 0.04, 0.2, 0.93, 0.36, 0.72);
    [-0.78, 0.26].forEach(z => [0.7, 1.05].forEach(y => Y.kutu2('trim', 0.04, 0.05, 0.05, 0.885, y, z)));
    Y.disk('trim', 0.38, 0.2, 0.05, 1.12, L + 0.1); Y.disk('boya', 0.35, 0.22, 0.05, 1.12, L + 0.1); Y.disk('krom', 0.12, 0.225, 0.05, 1.12, L + 0.1);
    Y.kutu2('stop', 0.15, 0.09, 0.05, 0.74, 0.76, L); Y.kutu2(0xf59e0b, 0.05, 0.09, 0.052, 0.83, 0.76, L); Y.kutu('trim', 1.8, 0.15, 0.14, 0, 0.5, L + 0.03);
    Y.kapilar(0.882, 0.48, 1.16, [-0.8, 0.14, 1.06], 1.02, 'krom'); Y.ayna(0.86, 1.28, -0.75);
    return {L: L + 0.07, W: 0.96, jant: 'kalin', teker: 1.12, plakaO: 0.5, plakaA: 0.62, amblem: null, aks: [-1.42, 1.4]};
  }
};
const JANT_GEO = {};
const LASTIK_GEO = new THREE.CylinderGeometry(0.36, 0.36, 0.25, 14).rotateZ(Math.PI / 2);
function jantGeo(tip){
  if(JANT_GEO[tip]) return JANT_GEO[tip];
  const Y = aracYapici();
  const halka = (m, r1, r2, x, n = 14) => { for(let i = 0; i < n; i++){ const a = i / n * TAU, b = (i + 1) / n * TAU, p = (r, t) => [x, Math.sin(t) * r, Math.cos(t) * r]; Y.dort(m, p(r1, a), p(r2, a), p(r2, b), p(r1, b)); } };
  const kol = (x, a, w1, w2, r1, r2) => { const c = Math.cos(a), s = Math.sin(a), p = (r, w) => [x, s * r + c * w, c * r - s * w]; Y.dort('jant', p(r1, -w1), p(r2, -w2), p(r2, w2), p(r1, w1)); };
  [0.13, -0.13].forEach(x => {
    if(tip === 'klasik'){ halka('beyaz', 0.2, 0.31, x); halka('jant', 0, 0.19, x * 1.04); return; }
    if(tip === 'celik'){ halka('jant', 0, 0.1, x * 1.03); halka('jant', 0.14, 0.24, x); for(let i = 0; i < 8; i++) kol(x * 1.01, i * TAU / 8, 0.022, 0.03, 0.08, 0.16); return; }
    halka('jant', tip === 'kalin' ? 0.2 : 0.235, tip === 'kalin' ? 0.245 : 0.275, x);
    halka('jant', 0, 0.05, x * 1.03, 8);
    if(tip === 'cok') for(let i = 0; i < 10; i++) kol(x * 1.01, i * TAU / 10 + (i % 2 ? 0.1 : -0.1), 0.012, 0.014, 0.03, 0.25);
    else for(let i = 0; i < (tip === 'kalin' ? 6 : 5); i++) kol(x * 1.01, i * TAU / (tip === 'kalin' ? 6 : 5) + 0.3, tip === 'kalin' ? 0.035 : 0.022, tip === 'kalin' ? 0.045 : 0.04, 0.03, 0.25);
  });
  return JANT_GEO[tip] = {jant: yumusakGeo(Y.parca.jant), beyaz: Y.parca.beyaz && yumusakGeo(Y.parca.beyaz)};
}
function parlat(geo){
  const p = geo.attributes.position, n = geo.attributes.normal, c = new Float32Array(p.count * 3);
  for(let i = 0; i < p.count; i++){
    const ny = n.getY(i), y = p.getY(i);
    const v = 0.72 + 0.3 * Math.min(1, Math.max(0, (y - 0.25) / 0.6)) + 0.12 * Math.max(0, ny) + 0.42 * Math.exp(-Math.pow((ny - 0.62) / 0.17, 2));
    c[i*3] = v; c[i*3+1] = v; c[i*3+2] = v * 1.03;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
}
const BOYA_CACHE = {};
const aracBoyasi = renk => BOYA_CACHE[renk] || (BOYA_CACHE[renk] = new THREE.MeshLambertMaterial({color: renk, vertexColors: true, side: THREE.DoubleSide}));
const ARAC_CAM = new THREE.MeshLambertMaterial({color: 0x1d3040, emissive: 0x0b1620, transparent: true, opacity: 0.62});
function aracModeli(type, modelId){
  const ad = type === 'taxi' ? 'taksi' : ARACLAR[modelId] ? modelId : type === 'sport' ? 'spor' : type === 'van' ? 'minibus' : type === 'suv' ? 'suv' : type === 'pickup' ? 'pickup' : 'sedan';
  if(ARAC_CACHE[ad]) return ARAC_CACHE[ad];
  const Y = aracYapici(), bilgi = ARACLAR[ad](Y), geo = {};
  Object.keys(Y.parca).forEach(k => { geo[k] = yumusakGeo(Y.parca[k]); });
  if(geo.boya) parlat(geo.boya);
  // üst hat (kaput, cam, tavan, bagaj): şerit ve spoyler buna oturur
  bilgi.profil = [...Y.ust, ...Y.dam].map(p => p[0]).sort((x, y) => x - y).map(z => {
    const d = z >= Y.dam[0][0] && z <= Y.dam[Y.dam.length - 1][0] ? cizgide(Y.dam, z) + 0.03 : 0;
    return [z, +(Math.max(cizgide(Y.ust, z), d) + 0.012).toFixed(3)];
  });
  // sürücünün gözü (iç ekran kamerası), tavan yüksekliği ve arkası dik mi (steyşın, jip, minibüs)
  const [t1, t2] = Y.tavan, dam = Math.max(...Y.dam.map(p => p[1]));
  // göz tavanın ön kenarının hemen gerisinde ve altında: tavan görüşe girmez, torpido ile direksiyon önünde kalır
  const kb = Y.kab, gz = Math.max(t1 + 0.1, kb.z[0][0] + 0.55);
  bilgi.goz = {x: -0.33, z: gz, y: Math.max(kb.y0 + 0.2, cizgide(Y.dam, t1) - 0.085 - Math.max(0.115, (gz - t1) * 0.55))};
  bilgi.kab = kb;
  bilgi.boy = dam; bilgi.tavanSon = t2; bilgi.dikArka = bilgi.L - t2 < 1.15;
  return ARAC_CACHE[ad] = {geo, bilgi};
}
// kaputtan bagaja, gövdenin hatlarını izleyen çift yarış şeridi (ışınla ölçülmez; gövde profilinden alınır)
function yarisSeridi(mesh, mat){
  const p = mesh.userData.arac.profil;
  const Y = aracYapici();
  [0.28, -0.28].forEach(x => { for(let i = 1; i < p.length; i++) Y.dort('s', [x - 0.1, p[i-1][1], p[i-1][0]], [x - 0.1, p[i][1], p[i][0]], [x + 0.1, p[i][1], p[i][0]], [x + 0.1, p[i-1][1], p[i-1][0]]); });
  const m = new THREE.Mesh(yumusakGeo(Y.parca.s), mat);
  m.userData.serit = m.geometry;
  mesh.add(m);
}
function spoylerTak(mesh, mat){
  const a = mesh.userData.arac;
  if(a.kanat) return; // kendi kanadı var
  const z = a.L - 0.28, y = cizgide(a.profil, z);
  addTo(mesh, B(a.W * 1.8, 0.05, 0.3), mat, 0, y + 0.24, z);
  [-0.6, 0.6].forEach(x => addTo(mesh, B(0.05, 0.24, 0.12), mat, x, y + 0.12, z));
}
function gercekAraba(g, renk, type, modelId){
  const {geo, bilgi: a} = aracModeli(type, modelId);
  const mal = {boya: aracBoyasi(renk), cam: ARAC_CAM, ic: M(a.ic || 0x4b4f57), trim: TRIM_M, izgara: DARK_GRILLE_M, krom: CHROME_M, far: HEAD_M, stop: TAIL_M, stop2: M(0xdc2626), koyu: M(0x15181e), gumus: M(0xb8c0ca), sari: TAXI_M};
  Object.keys(geo).forEach(k => {
    const m = new THREE.Mesh(geo[k], mal[k] || M(+k));
    if(k === 'far' || k === 'stop' || k === 'cam' || k === 'ic') m.name = k;
    else m.userData.govde = k;
    g.add(m);
  });
  addTo(g, GEO.plate, PLATE_M, 0, a.plakaA, a.L + 0.06);
  addTo(g, GEO.plate, PLATE_M, 0, a.plakaO, -(a.L + 0.075)).rotation.y = Math.PI;
  if(a.amblem){
    const [key, y1, y2, zemin, renk] = a.amblem, mat = getBrandBadgeMat(key, zemin, renk, renk), pg = GEO.amblem;
    if(y1) addTo(g, pg, mat, 0, y1, -(a.L + 0.045)).rotation.y = Math.PI;
    if(y2) addTo(g, pg, mat, 0, y2, a.L + 0.05);
  }
  const j = jantGeo(a.jant), r = a.teker || 1;
  a.aks.forEach(z => [1, -1].forEach(s => {
    const w = addTo(g, LASTIK_GEO, TIRE_M, s * (a.W - 0.13), 0.36 * r, z);
    w.name = 'wheel'; w.scale.set(1, r, r);
    addTo(w, j.jant, RIM_M, 0, 0, 0);
    if(j.beyaz) addTo(w, j.beyaz, M(0xf8fafc), 0, 0, 0);
  }));
  g.userData.arac = {L: a.L, W: a.W, kanat: !!a.kanat, profil: a.profil, isikY: a.plakaA + 0.02, goz: a.goz, boy: a.boy, tavanSon: a.tavanSon, dikArka: a.dikArka, kab: a.kab, ic: a.ic, geo, kokpit: a};
}
// ---- iç ekran kokpiti (döner oyunundan) ----
const C = {steer: 0}, S = {fuel: 100};
const KARMA_M = new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide});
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
const ARAC_GOZ = {x: 0, y: 1.25, z: 0.15};
/* ---- İç ekran kokpiti: yalnız sürücü koltuğundan bakarken çizilir (oyunda tek kokpit, arabadan arabaya taşınır) ---- */
// geometrinin kutunun içinde kalan kısmını keser; k: [yarı genişlik, y1, y2, z1, z2]
function kutuKes(geo, k){
  const ad = Object.keys(geo.attributes), at = ad.map(n => geo.attributes[n]), cik = ad.map(() => []);
  const n = geo.attributes.position.count, duzlem = [[0, 1, k[0]], [0, -1, k[0]], [1, -1, -k[1]], [1, 1, k[2]], [2, -1, -k[3]], [2, 1, k[4]]];
  const oku = i => at.map(a => Array.from(a.array.slice(i * a.itemSize, (i + 1) * a.itemSize)));
  const pi = ad.indexOf('position'), uz = (v, d) => d[1] * v[pi][d[0]] - d[2];
  const yaz = c => { for(let i = 2; i < c.length; i++) [c[0], c[i-1], c[i]].forEach(v => v.forEach((q, j) => cik[j].push(...q))); };
  for(let t = 0; t < n; t += 3){
    let c = [oku(t), oku(t + 1), oku(t + 2)];
    if(duzlem.some(d => c.every(v => uz(v, d) >= 0))){ yaz(c); continue; }
    for(const d of duzlem){
      const dis = [], ic = [];
      c.forEach((v, i) => {
        const w = c[(i + 1) % c.length], a = uz(v, d), b = uz(w, d);
        (a >= 0 ? dis : ic).push(v);
        if((a >= 0) !== (b >= 0)){ const f = a / (a - b), m = v.map((q, j) => q.map((x, e) => x + (w[j][e] - x) * f)); dis.push(m); ic.push(m); }
      });
      if(dis.length > 2) yaz(dis);
      c = ic;
      if(c.length < 3) break;
    }
  }
  const g = new THREE.BufferGeometry();
  ad.forEach((q, j) => g.setAttribute(q, new THREE.BufferAttribute(new Float32Array(cik[j]), at[j].itemSize)));
  return g;
}
function kokpitGeo(a){
  const o = a.kab, E = a.goz, K = karma(), z0 = o.z[0][0] + 0.03, son = o.z[o.z.length - 1][0], [t1, t2] = o.tavan;
  const gen = y => o.w0 + (o.w1 - o.w0) * (y - o.y0) / (o.y1 - o.y0), hw = o.w0 - 0.05, zr = Math.min(t2 + 0.25, son - 0.06), fl = 0.32;
  const koyu = 0x24272d, plastik = 0x34383f, dikis = 0x4b5059, kol = a.ic || 0x4b4f57, kolA = ton(kol, 1.25);
  // zemin, yan duvarlar, ön ve arka duvar
  const zo = (z0 + zr) / 2, zu = zr - z0, by = o.y0 + 0.02 - fl;
  K.kutu(0x1b1d21, hw * 2, 0.03, zu, 0, fl, zo);
  K.kutu2(koyu, 0.04, by, zu, hw - 0.02, fl + by / 2, zo);
  K.kutu2(plastik, 0.1, 0.03, zu, hw - 0.01, o.y0 + 0.02, zo); // pencere altı
  K.kutu2(dikis, 0.03, 0.035, 0.34, hw - 0.055, o.y0 - 0.14, E.z + 0.1); // kapı kolçağı
  K.kutu(koyu, hw * 2, by, 0.04, 0, fl + by / 2, zr);
  // torpido
  const ty = Math.max(E.y - 0.24, Math.min(E.y - 0.17, o.y0 + 0.03)), tw = gen(ty) - 0.04, on = E.z - 0.42, td = Math.max(0.1, on - z0);
  K.kutu(koyu, tw * 2, 0.05, td, 0, ty - 0.025, on - td / 2);
  K.kutu(plastik, tw * 2, 0.2, 0.06, 0, ty - 0.14, on - 0.02);
  K.kutu(koyu, tw * 2, ty - 0.2 - fl, 0.05, 0, (ty - 0.2 + fl) / 2, on - 0.09);
  K.kutu(0xb8c0ca, tw * 2 - 0.02, 0.01, 0.062, 0, ty - 0.11, on - 0.018);
  K.kutu(0x101216, 0.34, 0.03, 0.12, E.x, ty + 0.065, on - 0.03); // gösterge siperliği
  K.kutu(0x101216, 0.34, 0.1, 0.06, E.x, ty + 0.01, on - 0.06);
  K.kutu(0x0b0d10, 0.3, 0.17, 0.02, 0.02, ty + 0.02, on - 0.01); // orta ekran
  K.kutu([0.1, 0.32, 0.5], 0.27, 0.14, 0.004, 0.02, ty + 0.02, on + 0.002);
  K.kutu([0.25, 0.7, 0.95], 0.1, 0.012, 0.004, -0.04, ty + 0.055, on + 0.004);
  K.kutu([0.9, 0.95, 1], 0.012, 0.09, 0.004, 0.07, ty + 0.015, on + 0.004);
  [-0.08, 0.02, 0.12, 0.45].forEach(x => K.kutu(0x0b0d10, 0.08, 0.035, 0.012, x, ty - 0.15, on + 0.012)); // havalandırma
  K.kutu(plastik, 0.2, 0.26, Math.max(0.3, 0.75), 0, fl + 0.15, E.z + 0.0); // orta konsol
  K.sil(0xb8c0ca, 0.008, 0.01, 0.12, 0, fl + 0.33, E.z - 0.1, 0.2); K.kure(0x101216, 0.026, 0.026, 0.026, 0, fl + 0.4, E.z - 0.11);
  // koltuklar: önde iki koltuk, yer varsa arka sıralar
  const sira = [E.z + 0.22];
  while(zr - sira[sira.length - 1] > 0.95) sira.push(Math.min(zr - 0.14, sira[sira.length - 1] + 0.9));
  sira.forEach((z, i) => {
    const ust = Math.min(i ? E.y - 0.1 : E.y - 0.06, cizgide(o.z, z + 0.12) - 0.2), ot = Math.max(fl + 0.12, Math.min(E.y - 0.58, ust - 0.4)), w = i ? 0.56 : 0.44, x = i ? 0.3 : 0.33;
    if(ust - ot < 0.15) return;
    K.kutu2(kol, w, 0.14, 0.44, x, ot - 0.04, z - 0.2);
    (i ? [-x, x] : [x]).forEach(kx => { // sürücünün kendi arkalığı çizilmez: arkaya bakınca görüşü kapatırdı
      K.kutu(kol, w, ust - ot + 0.05, 0.13, kx, (ust + ot) / 2, z + 0.06, 0.1);
      K.kutu(kolA, w * 0.62, (ust - ot) * 0.8, 0.02, kx, (ust + ot) / 2, z - 0.01, 0.1);
      if(ust + 0.16 < cizgide(o.z, z + 0.12) - 0.08) K.kutu(kol, 0.24, 0.12, 0.08, kx, ust + 0.1, z + 0.09, 0.1);
    });
  });
  const sz = sira[sira.length - 1] + 0.16;
  if(zr - sz > 0.06) K.kutu(koyu, hw * 2, 0.03, zr - sz, 0, o.y0, (zr + sz) / 2); // arka raf
  // tavan döşemesi
  const tz = [t1 + 0.01, ...o.z.map(p => p[0]).filter(z => z > t1 + 0.02 && z < t2 - 0.02), t2 - 0.01];
  K.izgara(tz.map(z => { const y = cizgide(o.z, z) - 0.075, g = gen(y) - 0.02; return [[-g, y, z], [g, y, z]]; }), tz.map(() => 0x8b8f96));
  return {geo: K.bitir(), ty, on, kes: [hw, fl, o.y0 + 0.08, z0 + 0.02, zr], kesTrim: [0.6, fl, o.y0 + 0.32, z0 + 0.02, zr]};
}
let KOKPIT = null;
function kokpitKur(){
  const g = new THREE.Group(), K = karma();
  K.ekle(0x15171b, new THREE.TorusGeometry(0.155, 0.017, 6, 12), 0, 0, 0);
  K.kutu(0x2b2f36, 0.29, 0.035, 0.016, 0, 0, 0); K.kutu(0x2b2f36, 0.035, 0.14, 0.016, 0, -0.075, 0);
  K.sil(0x1b1d21, 0.05, 0.05, 0.03, 0, 0, 0.006, Math.PI / 2, 0, 0, 10); K.sil(0xb8c0ca, 0.018, 0.018, 0.034, 0, 0, 0.007, Math.PI / 2, 0, 0, 8);
  const ic = addTo(g, BIRIM.kutu, KARMA_M, 0, 0, 0), egik = new THREE.Group();
  g.add(egik); egik.rotation.x = -0.35;
  const tekerlek = addTo(egik, K.bitir(), KARMA_M, 0, 0, 0);
  const kadran = addTo(g, new THREE.PlaneGeometry(0.24, 0.09), new THREE.MeshBasicMaterial({map: tex(256, 96, (c, w, h) => {
    c.fillStyle = '#0b0d10'; c.fillRect(0, 0, w, h);
    [[70, 220], [186, 100]].forEach(([x, son], q) => {
      c.strokeStyle = '#e5e7eb'; c.lineWidth = 3; c.beginPath(); c.arc(x, 50, 42, Math.PI * 0.75, Math.PI * 2.25); c.stroke();
      c.strokeStyle = '#ef4444'; c.beginPath(); if(q) c.arc(x, 50, 42, Math.PI * 0.75, Math.PI * 0.95); else c.arc(x, 50, 42, Math.PI * 1.95, Math.PI * 2.25); c.stroke();
      c.strokeStyle = '#e5e7eb';
      for(let i = 0; i <= 10; i++){ const t = Math.PI * (0.75 + 0.15 * i); c.beginPath(); c.moveTo(x + Math.cos(t) * 41, 50 + Math.sin(t) * 41); c.lineTo(x + Math.cos(t) * (i % 5 ? 34 : 29), 50 + Math.sin(t) * (i % 5 ? 34 : 29)); c.stroke(); }
    });
  })}), 0, 0, 0);
  const ig = new THREE.PlaneGeometry(0.004, 0.034).translate(0, 0.014, 0), im = new THREE.MeshBasicMaterial({color: 0xff5a36});
  KOKPIT = {g, ic, egik, tekerlek, kadran, hiz: addTo(kadran, ig, im, -0.0544, -0.002, 0.003), benzin: addTo(kadran, ig, im, 0.0544, -0.002, 0.003), don: 0};
}
function icEkranGizle(mesh, gizli){
  if(!mesh || !!mesh.userData.icGizli === gizli) return;
  mesh.userData.icGizli = gizli;
  const a = mesh.userData.arac;
  if(!KOKPIT) kokpitKur();
  if(!a.kokpit.kokpitD) a.kokpit.kokpitD = kokpitGeo(a);
  const d = a.kokpit.kokpitD, E = a.goz;
  mesh.children.forEach(ch => {
    if(ch.name === 'cam' || ch.name === 'ic') ch.visible = !gizli;
    else if(ch.userData.govde){ // gövdenin kabin içine taşan yüzeyleri kesik kopyasıyla değişir
      const k = ch.userData.govde, asil = a.geo[k];
      if(gizli && !d[k]){ d[k] = kutuKes(asil, d.kes); if(k === 'trim') d[k] = kutuKes(d[k], d.kesTrim); }
      ch.geometry = gizli ? d[k] : asil;
    } else if(ch.userData.serit){ // şerit cam olmayınca havada kalmasın: yalnız kaput ve bagajdaki parçası görünür
      const asil = ch.userData.serit, z = a.kab.z;
      if(gizli && !ch.userData.kisa) ch.userData.kisa = kutuKes(asil, [1, 0, 3, z[0][0], z[z.length - 1][0]]);
      ch.geometry = gizli ? ch.userData.kisa : asil;
    }
  });
  if(gizli){
    mesh.add(KOKPIT.g);
    KOKPIT.ic.geometry = d.geo;
    KOKPIT.egik.position.set(E.x, E.y - 0.26, E.z - 0.36);
    KOKPIT.kadran.position.set(E.x, d.ty + 0.005, d.on - 0.025);
  } else mesh.remove(KOKPIT.g);
}
function kokpitGuncelle(kmh, dt){
  const k = KOKPIT;
  k.don += ((C.steer || 0) * 1.5 - k.don) * Math.min(1, dt * 7);
  k.tekerlek.rotation.z = -k.don;
  k.hiz.rotation.z = Math.PI * (0.75 - 1.5 * Math.min(1, kmh / 240));
  k.benzin.rotation.z = Math.PI * (0.75 - 1.5 * Math.max(0, Math.min(1, S.fuel / 100)));
}
const yap = ([id, , tip, renk]) => {
  const g = new THREE.Group();
  gercekAraba(g, id === 'bugatti' ? '#4a86d8' : renk, tip, id);
  if(id === 'bugatti'){ yarisSeridi(g, M(0x111111)); spoylerTak(g, M(0x111111)); }
  return g;
};
yap.ic = icEkranGizle;
yap.guncelle = (steer, kmh, dt) => { if(KOKPIT && KOKPIT.g.parent){ C.steer = steer; kokpitGuncelle(kmh, dt); } };
// ---- motorlar, helikopter ve tekne (döner oyunundan) ----
const INSAN_CACHE = {}, GOLD_FORK_M = M(0xd4af37);
const MOTO_CACHE = {};
function motoYapici(){
  const Y = aracYapici();
  Y.boru = (m, a, b, r, r2 = r, seg = 7) => { // iki nokta arası boru
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), g = new THREE.CylinderGeometry(r2, r, L, seg);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())));
    Y.ekle(m, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  };
  Y.boru2 = (m, a, b, r, r2, seg) => [1, -1].forEach(s => Y.boru(m, [s * a[0], a[1], a[2]], [s * b[0], b[1], b[2]], r, r2, seg));
  Y.hat = (m, p, r, r2 = r) => { for(let i = 1; i < p.length; i++) Y.boru(m, p[i-1], p[i], r + (r2 - r) * (i - 1) / (p.length - 1), r + (r2 - r) * i / (p.length - 1)); };
  Y.diskX = (m, r, d, x, y, z, seg = 12) => Y.ekle(m, new THREE.CylinderGeometry(r, r, d, seg).rotateZ(Math.PI / 2), x, y, z);
  Y.kure = (m, rx, ry, rz, x, y, z, dx = 0) => Y.ekle(m, new THREE.SphereGeometry(1, 10, 8), x, y, z, dx, 0, 0, rx, ry, rz);
  // tekerleği saran çamurluk: a1..a2 açıları (0 = arka, 90 = üst, 180 = ön)
  Y.camurluk = (m, z, y, r, a1, a2, w, et = 0.05) => {
    const n = 8, N = i => { const a = (a1 + (a2 - a1) * i / n) * Math.PI / 180, k = Math.cos(a), s = Math.sin(a); return [[w, y + s * (r - et), z + k * (r - et)], [w * 0.8, y + s * r, z + k * r], [0, y + s * (r + 0.018), z + k * (r + 0.018)]]; };
    for(let i = 0; i < n; i++){ const p = N(i), q = N(i + 1); for(let j = 0; j < 2; j++) [1, -1].forEach(s => { const t = v => [s * v[0], v[1], v[2]]; Y.dort(m, t(p[j]), t(q[j]), t(q[j+1]), t(p[j+1])); }); }
  };
  // z boyunca [yarı genişlik, alt, üst] kesitleriyle yuvarlak gövde; kesik: alt kısım daralması
  Y.damla = (m, t, kesik = 0.55, sirt = 0.03) => Y.orgu(m, t.map(k => k[0]), z => { const k = t.find(q => q[0] === z), [, w, a, u] = k, h = u - a; return [[0, a], [w * kesik, a + h * 0.02], [w * 0.93, a + h * 0.28], [w, a + h * 0.55], [w * 0.86, a + h * 0.82], [w * 0.5, u - sirt * 0.35], [0, u]]; }, true);
  Y.motorBlok = (m, y, z) => { // karter, silindir ve soğutma kanatları
    Y.kutu('koyu', 0.26, 0.2, 0.42, 0, y, z); Y.diskX('gumus', 0.115, 0.32, 0, y + 0.01, z + 0.1); Y.diskX('koyu', 0.075, 0.335, 0, y + 0.01, z + 0.1); Y.diskX('gumus', 0.075, 0.31, 0, y - 0.01, z - 0.13);
    Y.kutu('koyu', 0.22, 0.2, 0.17, 0, y + 0.18, z - 0.1, -0.35); for(let i = 0; i < 4; i++) Y.kutu(m, 0.25, 0.014, 0.21, 0, y + 0.12 + i * 0.045, z - 0.08 - i * 0.017, -0.35);
  };
  return Y;
}
// jant: kollu ya da telli; lastik profili yuvarlak
const MOTO_JANT = {};
function motoJant(tur){
  if(MOTO_JANT[tur]) return MOTO_JANT[tur];
  const Y = motoYapici(), genis = tur === 'on' ? 0 : 1, pr = [[0.275, -0.06], [0.315, -0.082], [0.345, -0.07], [0.36, -0.03], [0.36, 0.03], [0.345, 0.07], [0.315, 0.082], [0.275, 0.06]];
  Y.ekle('lastik', new THREE.LatheGeometry(pr.map(p => new THREE.Vector2(p[0], p[1])), 20).rotateZ(Math.PI / 2), 0, 0, 0);
  Y.ekle('jant', new THREE.LatheGeometry([[0.278, -0.05], [0.25, -0.035], [0.25, 0.035], [0.278, 0.05]].map(p => new THREE.Vector2(p[0], p[1])), 20).rotateZ(Math.PI / 2), 0, 0, 0);
  Y.diskX('jant', 0.045, 0.13, 0, 0, 0, 10);
  if(tur === 'tel') for(let i = 0; i < 16; i++){ const a = i / 16 * TAU, s = i % 2 ? 1 : -1; Y.boru('tel', [s * 0.045, Math.sin(a) * 0.04, Math.cos(a) * 0.04], [0, Math.sin(a + 0.25 * s) * 0.255, Math.cos(a + 0.25 * s) * 0.255], 0.005, 0.005, 4); }
  else for(let i = 0; i < 5; i++){ const a = i / 5 * TAU; [0.16, -0.16].forEach(k => Y.boru('jant', [0, Math.sin(a) * 0.03, Math.cos(a) * 0.03], [0, Math.sin(a + k) * 0.255, Math.cos(a + k) * 0.255], 0.018, 0.013, 5)); }
  [1, -1].forEach(s => Y.ekle('fren', new THREE.RingGeometry(0.1, 0.165, 16).rotateY(Math.PI / 2), s * 0.07, 0, 0));
  const g = {}; Object.keys(Y.parca).forEach(k => { g[k] = yumusakGeo(Y.parca[k]); });
  return MOTO_JANT[tur] = g;
}
const MOTORLAR = {
  // 🏍️ Yarış motoru: tam grenaj, çift keskin far, sivri kuyruk
  yaris_motor(Y, s2){
    Y.motorBlok('gumus', 0.44, 0.02);
    // grenaj kabuğu (alttan açık)
    const G = [[-1.0, 0.02, 0.83, 0.86], [-0.94, 0.09, 0.77, 0.905], [-0.84, 0.145, 0.69, 0.955], [-0.7, 0.185, 0.57, 0.985], [-0.55, 0.2, 0.42, 0.95], [-0.36, 0.2, 0.3, 0.86], [-0.1, 0.19, 0.24, 0.72], [0.12, 0.165, 0.24, 0.55], [0.3, 0.12, 0.26, 0.42]];
    Y.orgu('boya', G.map(k => k[0]), z => { const [, w, a, u] = G.find(k => k[0] === z), h = u - a; return [[w * 0.5, a], [w * 0.9, a + h * 0.16], [w, a + h * 0.45], [w * 0.95, a + h * 0.74], [w * 0.6, u - h * 0.05], [0, u]]; });
    Y.kutu2('izgara', 0.012, 0.17, 0.2, 0.2, 0.56, -0.3, 0.45, 0.03); Y.kutu2(s2 ? 'yesil' : 'beyaz', 0.012, 0.045, 0.56, 0.195, 0.4, -0.18, -0.2, -0.03); Y.kutu2('izgara', 0.012, 0.05, 0.3, 0.192, 0.72, -0.42, 0.25, 0.05);
    Y.kutu('izgara', 0.15, 0.05, 0.05, 0, 0.805, -0.95, 0.2);
    [1, -1].forEach(s => { Y.ekle('far', B(0.115, 0.036, 0.03), s * 0.088, 0.872, -0.925, -0.3, s * 0.62, s * 0.3); Y.ekle('izgara', B(0.13, 0.058, 0.028), s * 0.087, 0.868, -0.917, -0.3, s * 0.62, s * 0.3); });
    Y.orgu('cam', [-0.86, -0.76, -0.64, -0.52], z => { const t = (z + 0.86) / 0.34, w = 0.09 + t * 0.075, u = 0.95 + t * 0.15; return [[w, 0.94 + t * 0.02], [w * 0.85, u - 0.03], [0, u + 0.01]]; });
    Y.damla('boya', [[-0.46, 0.11, 0.78, 0.92], [-0.36, 0.165, 0.77, 0.99], [-0.18, 0.18, 0.76, 1.02], [0.0, 0.145, 0.76, 0.965], [0.14, 0.09, 0.76, 0.87]]);
    Y.ekle('krom', new THREE.CylinderGeometry(0.042, 0.042, 0.02, 10), 0, 1.02, -0.22);
    Y.damla('koyu', [[0.08, 0.1, 0.79, 0.86], [0.22, 0.14, 0.79, 0.865], [0.4, 0.13, 0.81, 0.89], [0.47, 0.1, 0.83, 0.93]]);
    Y.damla('boya', [[0.28, 0.12, 0.72, 0.83], [0.46, 0.135, 0.79, 0.95], [0.66, 0.115, 0.87, 1.02], [0.86, 0.07, 0.94, 1.045], [0.97, 0.03, 0.985, 1.04]]);
    Y.damla('koyu', [[0.46, 0.08, 0.93, 0.985], [0.6, 0.09, 0.96, 1.035], [0.74, 0.07, 0.99, 1.06]]);
    Y.kutu('stop', 0.12, 0.03, 0.03, 0, 1.005, 0.965); Y.kutu('koyu', 0.03, 0.03, 0.22, 0, 0.88, 0.94, 0.75); Y.kutu2('turuncu', 0.07, 0.022, 0.03, 0.1, 0.87, 0.97);
    Y.boru2('altin', [0.095, 0.34, -0.93], [0.095, 0.66, -0.78], 0.024); Y.boru2('altin', [0.095, 0.6, -0.81], [0.095, 0.93, -0.655], 0.031); Y.camurluk('boya', -0.92, 0.36, 0.41, 40, 150, 0.09);
    Y.boru2('gumus', [0.1, 0.44, 0.24], [0.1, 0.37, 0.92], 0.034, 0.026); Y.boru('kirmizi', [0, 0.5, 0.36], [0, 0.76, 0.3], 0.03);
    Y.hat('krom', [[0.05, 0.34, -0.3], [0.09, 0.25, -0.16], [0.13, 0.25, 0.2], [0.17, 0.36, 0.42]], 0.028); Y.boru('koyu', [0.175, 0.38, 0.42], [0.2, 0.62, 0.86], 0.05, 0.062, 10); Y.boru('krom', [0.2, 0.62, 0.86], [0.202, 0.64, 0.9], 0.056, 0.05, 10);
    Y.kutu2('koyu', 0.1, 0.018, 0.05, 0.2, 0.42, 0.24); Y.boru2('koyu', [0.17, 0.96, -0.56], [0.33, 0.93, -0.53], 0.017);
    return {jant: 'kol', binici: 'spor', plaka: [0.79, 1.0]};
  },
  // ⚡ Süper motor: kanatçıklar, tek ortalı far, yeşil şasi, dev egzoz
  super_motor(Y){
    MOTORLAR.yaris_motor(Y, true);
    [1, -1].forEach(s => { Y.ekle('koyu', B(0.15, 0.012, 0.13), s * 0.235, 0.78, -0.74, 0.12, 0, s * -0.22); Y.ekle('koyu', B(0.13, 0.012, 0.11), s * 0.235, 0.64, -0.64, 0.12, 0, s * -0.18); Y.ekle('koyu', B(0.012, 0.15, 0.12), s * 0.3, 0.705, -0.69); });
    Y.hat('yesil', [[0.19, 0.84, -0.42], [0.2, 0.66, -0.12], [0.17, 0.5, 0.22]], 0.02); Y.hat('yesil', [[-0.19, 0.84, -0.42], [-0.2, 0.66, -0.12], [-0.17, 0.5, 0.22]], 0.02);
    Y.boru('gumus', [-0.175, 0.38, 0.42], [-0.2, 0.62, 0.86], 0.05, 0.062, 10); Y.kutu('far', 0.07, 0.03, 0.02, 0, 0.842, -0.982, -0.3);
    return {jant: 'kol', binici: 'spor', plaka: [0.79, 1.0]};
  },
  // 🛵 Klasik İtalyan scooter: göğüs kalkanı, yuvarlak far, tombul arka
  scooter(Y, kurye){
    const kr = i => [[0.12, 0.33, -0.44], [0.2, 0.4, -0.54], [0.235, 0.56, -0.6], [0.225, 0.74, -0.64], [0.16, 0.88, -0.66], [0.07, 0.95, -0.655]][i];
    Y.orgu('boya', [0, 1, 2, 3, 4, 5], i => { const [w, y, z] = kr(i); return [[w * 0.98, y, z + 0.085], [w, y, z + 0.055], [w * 0.62, y, z + 0.005], [0, y, z - 0.03]]; });
    Y.orgu('krem', [0, 1, 2, 3, 4, 5], i => { const [w, y, z] = kr(i); return [[w * 0.97, y, z + 0.08], [w * 0.6, y, z + 0.05], [0, y, z + 0.04]]; });
    Y.kutu('krom', 0.045, 0.34, 0.02, 0, 0.64, -0.66, 0.16); Y.kutu('izgara', 0.022, 0.24, 0.025, 0, 0.64, -0.665, 0.16);
    Y.damla('boya', [[-0.5, 0.14, 0.3, 0.37], [-0.3, 0.2, 0.29, 0.36], [0.08, 0.2, 0.29, 0.36], [0.2, 0.17, 0.3, 0.42]]); [-0.13, -0.05, 0.05, 0.13].forEach(x => Y.kutu('koyu', 0.022, 0.012, 0.42, x, 0.365, -0.18)); Y.kutu2('krom', 0.012, 0.03, 0.6, 0.203, 0.33, -0.16);
    Y.damla('boya', [[0.12, 0.1, 0.36, 0.72], [0.24, 0.16, 0.36, 0.77], [0.44, 0.22, 0.4, 0.78], [0.68, 0.225, 0.43, 0.77], [0.88, 0.19, 0.48, 0.745], [1.0, 0.12, 0.53, 0.7]], 0.6);
    Y.kutu2('krom', 0.012, 0.016, 0.42, 0.224, 0.61, 0.56); [0.5, 0.56, 0.62].forEach(z => Y.kutu2('izgara', 0.012, 0.075, 0.018, 0.224, 0.54, z, 0.3));
    Y.damla(kurye ? 'koyu' : 'kahve', [[0.1, 0.11, 0.75, 0.81], [0.24, 0.155, 0.76, 0.855], [0.46, 0.165, 0.77, 0.845], [0.56, 0.165, 0.77, 0.87], [0.76, 0.15, 0.76, 0.87], [0.86, 0.09, 0.74, 0.81]]);
    Y.kure('boya', 0.115, 0.095, 0.12, 0, 0.99, -0.62); Y.disk('krom', 0.082, 0.05, 0, 0.99, -0.715); Y.disk('far', 0.068, 0.056, 0, 0.99, -0.717);
    Y.camurluk('boya', -0.92, 0.36, 0.425, -5, 165, 0.115, 0.14); Y.boru('gumus', [0.1, 0.38, -0.92], [0.05, 0.75, -0.68], 0.026); Y.boru('gumus', [-0.1, 0.38, -0.92], [-0.05, 0.75, -0.68], 0.026);
    Y.kutu2('turuncu', 0.045, 0.045, 0.02, 0.16, 0.8, -0.65); Y.kutu('stop', 0.14, 0.055, 0.03, 0, 0.665, 1.015); Y.kutu2('turuncu', 0.04, 0.04, 0.03, 0.12, 0.665, 0.985);
    Y.kutu('koyu', 0.14, 0.16, 0.34, -0.12, 0.38, 0.72); Y.boru('krom', [0.13, 0.32, 0.4], [0.16, 0.36, 0.66], 0.022); Y.boru('koyu', [0.16, 0.36, 0.62], [0.17, 0.4, 1.02], 0.055, 0.06, 10);
    Y.hat('krom', [[0.16, 0.78, 0.8], [0.13, 0.86, 1.0], [-0.13, 0.86, 1.0], [-0.16, 0.78, 0.8]], 0.011); Y.boru2('krom', [0.06, 0.2, 0.0], [0.13, 0.06, 0.06], 0.013);
    if(kurye){ // paket servis kutusu
      Y.kutu('koyu', 0.36, 0.03, 0.42, 0, 0.885, 0.78); Y.kutu('turuncu', 0.5, 0.42, 0.46, 0, 1.11, 0.8); Y.kutu('koyu', 0.52, 0.045, 0.48, 0, 1.33, 0.8); Y.kutu('beyaz', 0.505, 0.05, 0.465, 0, 1.0, 0.8);
      Y.kutu2('koyu', 0.03, 0.42, 0.03, 0.245, 1.11, 1.02); Y.disk('sari', 0.1, 0.014, 0, 1.16, 1.03); Y.disk('kirmizi', 0.05, 0.02, 0, 1.16, 1.032); Y.orgu('cam', [0, 1, 2], i => [[0.17 - i * 0.02, 1.03 + i * 0.13, -0.64 + i * 0.05], [0.1, 1.03 + i * 0.13, -0.69 + i * 0.05], [0, 1.03 + i * 0.13, -0.7 + i * 0.05]]);
    }
    return {jant: 'kol', binici: 'dik', plaka: [0.52, 1.045]};
  },
  kurye_motor(Y){ return MOTORLAR.scooter(Y, true); },
  // 🏍️ Chopper: V motor, damla depo, uzun çatal, çift egzoz, geniş çamurluk
  chopper_motor(Y){
    Y.kutu('koyu', 0.24, 0.17, 0.44, 0, 0.36, 0.0); Y.diskX('krom', 0.115, 0.3, 0, 0.37, 0.12); Y.diskX('krom', 0.08, 0.31, 0, 0.37, -0.12); Y.diskX('koyu', 0.05, 0.325, 0, 0.37, 0.12);
    [[-0.42, -0.1], [0.42, 0.1]].forEach(([a, z]) => { // V silindirler
      const s = Math.sin(a), c = Math.cos(a); Y.boru('koyu', [0, 0.42, z], [0, 0.42 + c * 0.27, z + s * 0.27], 0.075, 0.075, 10);
      for(let i = 0; i < 6; i++){ const t = 0.08 + i * 0.033; Y.ekle('krom', new THREE.CylinderGeometry(0.1, 0.1, 0.012, 12), 0, 0.42 + c * t, z + s * t, a); }
      Y.ekle('krom', new THREE.CylinderGeometry(0.075, 0.095, 0.05, 10), 0, 0.42 + c * 0.29, z + s * 0.29, a);
    });
    Y.diskX('krom', 0.075, 0.06, 0.12, 0.6, 0.0);
    Y.damla('boya', [[-0.5, 0.06, 0.83, 0.92], [-0.4, 0.13, 0.8, 0.98], [-0.24, 0.175, 0.78, 1.0], [-0.04, 0.14, 0.78, 0.95], [0.12, 0.07, 0.78, 0.86], [0.18, 0.02, 0.79, 0.82]]);
    Y.ekle('krom', new THREE.CylinderGeometry(0.04, 0.04, 0.025, 10), 0.05, 1.0, -0.26); Y.kutu('krom', 0.045, 0.014, 0.46, 0, 0.985, -0.17, 0.1); Y.kutu2('turuncu', 0.01, 0.022, 0.3, 0.166, 0.9, -0.22);
    Y.damla('kahve', [[0.08, 0.09, 0.7, 0.8], [0.22, 0.165, 0.68, 0.76], [0.42, 0.18, 0.68, 0.77], [0.5, 0.13, 0.72, 0.87], [0.7, 0.11, 0.78, 0.885], [0.8, 0.08, 0.78, 0.86]]);
    Y.camurluk('boya', 0.92, 0.36, 0.46, -12, 128, 0.135, 0.09); Y.camurluk('boya', -0.92, 0.36, 0.42, 20, 140, 0.1, 0.08);
    Y.boru2('krom', [0.115, 0.34, -0.95], [0.115, 0.98, -0.58], 0.026); Y.boru2('krom', [0.115, 0.7, -0.74], [0.115, 1.0, -0.57], 0.037); Y.kutu('krom', 0.27, 0.035, 0.09, 0, 0.93, -0.61, -0.52); Y.kutu('krom', 0.27, 0.035, 0.09, 0, 0.74, -0.72, -0.52);
    Y.kure('krom', 0.105, 0.105, 0.11, 0, 0.84, -0.79); Y.disk('far', 0.088, 0.03, 0, 0.84, -0.89); Y.disk('krom', 0.098, 0.02, 0, 0.84, -0.882); Y.kutu2('turuncu', 0.05, 0.05, 0.05, 0.18, 0.82, -0.72);
    Y.hat('koyu', [[0, 0.86, -0.5], [0, 0.5, -0.36], [0, 0.28, -0.16], [0, 0.28, 0.3], [0, 0.62, 0.42]], 0.026); Y.boru('koyu', [0, 0.8, -0.44], [0, 0.66, 0.4], 0.024);
    Y.boru2('koyu', [0.12, 0.4, 0.3], [0.12, 0.36, 0.92], 0.03); Y.boru2('krom', [0.145, 0.4, 0.86], [0.145, 0.7, 0.56], 0.028);
    Y.hat('krom', [[0.09, 0.62, -0.22], [0.16, 0.48, -0.3], [0.2, 0.3, -0.12], [0.2, 0.27, 0.3]], 0.03); Y.boru('krom', [0.2, 0.27, 0.28], [0.2, 0.29, 1.1], 0.044, 0.05, 10); Y.hat('krom', [[0.1, 0.6, 0.18], [0.18, 0.45, 0.22], [0.2, 0.39, 0.36]], 0.03); Y.boru('krom', [0.2, 0.39, 0.34], [0.2, 0.4, 1.02], 0.044, 0.05, 10);
    Y.hat('krom', [[0.12, 0.72, 0.68], [0.12, 1.14, 0.86], [0.06, 1.22, 0.89], [-0.06, 1.22, 0.89], [-0.12, 1.14, 0.86], [-0.12, 0.72, 0.68]], 0.014); Y.kutu('kahve', 0.2, 0.15, 0.05, 0, 1.08, 0.82, -0.4);
    Y.hat('krom', [[0.05, 0.95, -0.55], [0.12, 1.1, -0.56], [0.3, 1.09, -0.5], [0.4, 1.04, -0.42]], 0.015); Y.hat('krom', [[-0.05, 0.95, -0.55], [-0.12, 1.1, -0.56], [-0.3, 1.09, -0.5], [-0.4, 1.04, -0.42]], 0.015);
    Y.boru('krom', [0.12, 0.3, -0.36], [0.27, 0.3, -0.36], 0.02); Y.boru('krom', [-0.12, 0.3, -0.36], [-0.27, 0.3, -0.36], 0.02); Y.kutu('stop', 0.1, 0.06, 0.05, 0, 0.72, 1.24); Y.damla('kahve', [[0.62, 0.2, 0.42, 0.66], [0.64, 0.22, 0.4, 0.68], [0.9, 0.22, 0.42, 0.67], [0.92, 0.2, 0.44, 0.65]]);
    return {jant: 'tel', jantM: 'krom', binici: 'dik', plaka: [0.6, 1.36]};
  },
  // 🏍️ Dağ motoru: yüksek gaga çamurluk, ince uzun sele, tırtıklı lastik, el korumaları
  cross_motor(Y){
    Y.motorBlok('gumus', 0.47, 0.02); Y.hat('turuncu', [[0, 0.9, -0.52], [0, 0.56, -0.34], [0, 0.34, -0.18], [0, 0.32, 0.26], [0, 0.74, 0.3]], 0.026); Y.kutu('koyu', 0.2, 0.02, 0.34, 0, 0.31, 0.0);
    Y.damla('boya', [[-0.4, 0.09, 0.78, 0.9], [-0.3, 0.135, 0.74, 0.95], [-0.12, 0.125, 0.74, 0.95], [0.04, 0.09, 0.76, 0.91]]);
    [1, -1].forEach(s => { const t = p => [s * p[0], p[1], p[2]]; Y.dort('boya', t([0.13, 0.93, -0.18]), t([0.17, 0.88, -0.5]), t([0.185, 0.62, -0.44]), t([0.15, 0.68, -0.12])); Y.dort('koyu', t([0.168, 0.8, -0.42]), t([0.182, 0.73, -0.46]), t([0.176, 0.68, -0.26]), t([0.16, 0.76, -0.22])); Y.dort('beyaz', t([0.115, 0.9, 0.28]), t([0.12, 0.93, 0.68]), t([0.13, 0.72, 0.6]), t([0.13, 0.66, 0.3])); Y.dort('koyu', t([0.13, 0.86, 0.4]), t([0.132, 0.875, 0.58]), t([0.137, 0.79, 0.55]), t([0.137, 0.77, 0.4])); });
    Y.damla('koyu', [[-0.2, 0.06, 0.9, 0.96], [0.0, 0.085, 0.88, 0.955], [0.3, 0.1, 0.88, 0.95], [0.6, 0.09, 0.91, 0.99], [0.72, 0.06, 0.94, 0.985]]);
    Y.orgu('boya', [0.5, 0.7, 0.9, 1.1], z => { const t = (z - 0.5) / 0.6; return [[0.09 - t * 0.02, 0.86 + t * 0.13], [0.06, 0.895 + t * 0.13], [0, 0.9 + t * 0.13]]; });
    Y.orgu('boya', [-1.42, -1.25, -1.0, -0.78, -0.6], z => { const t = (z + 1.42) / 0.82, w = 0.045 + Math.sin(t * 2.4) * 0.055, y = 0.79 + Math.sin(t * Math.PI) * 0.05 + t * 0.01; return [[w, y - 0.025], [w * 0.75, y], [0, y + 0.012]]; });
    Y.orgu('beyaz', [0, 1, 2], i => { const w = [0.075, 0.1, 0.085][i], y = [0.84, 0.95, 1.07][i], z = [-0.76, -0.74, -0.67][i]; return [[w, y, z + 0.05], [w * 0.7, y, z], [0, y, z - 0.015]]; }); Y.kutu('far', 0.1, 0.055, 0.03, 0, 0.92, -0.765, -0.1);
    Y.boru2('altin', [0.095, 0.34, -0.93], [0.095, 0.7, -0.76], 0.024); Y.boru2('koyu', [0.095, 0.62, -0.8], [0.095, 0.99, -0.62], 0.032); Y.boru2('gumus', [0.09, 0.46, 0.24], [0.1, 0.37, 0.92], 0.032, 0.026); Y.boru('turuncu', [0, 0.5, 0.34], [0, 0.82, 0.24], 0.034);
    Y.hat('krom', [[0.05, 0.62, -0.18], [0.12, 0.46, -0.3], [0.15, 0.42, -0.05], [0.14, 0.62, 0.26]], 0.026); Y.boru('gumus', [0.15, 0.64, 0.28], [0.17, 0.84, 0.8], 0.045, 0.055, 10); Y.boru('koyu', [0.17, 0.84, 0.8], [0.172, 0.86, 0.84], 0.05, 0.045, 10);
    Y.kutu('stop', 0.1, 0.03, 0.03, 0, 0.985, 1.09); Y.kutu2('koyu', 0.1, 0.02, 0.06, 0.18, 0.38, 0.16);
    return {jant: 'tel', jantM: 'koyu', binici: 'dik', plaka: [0.84, 1.03]};
  }
};
function motoModeli(modelId){
  const ad = MOTORLAR[modelId] ? modelId : 'yaris_motor';
  if(MOTO_CACHE[ad]) return MOTO_CACHE[ad];
  const Y = motoYapici(), bilgi = MOTORLAR[ad](Y), geo = {};
  Object.keys(Y.parca).forEach(k => { geo[k] = yumusakGeo(Y.parca[k]); });
  if(geo.boya) parlat(geo.boya);
  return MOTO_CACHE[ad] = {geo, bilgi};
}
// tulumlu ve kasklı sürücü; spor motorda öne yatık, diğerlerinde dik oturur
function biniciGeo(renk, tur){
  const key = 'binici|' + renk + '|' + tur;
  if(INSAN_CACHE[key]) return INSAN_CACHE[key];
  const K = karma(), sp = tur === 'spor', tul = 0x171b22, tul2 = 0x2a303a, B0 = sp ? [0.93, 0.3] : [0.88, 0.26], O = sp ? [1.3, -0.04] : [1.38, 0.2], EL = sp ? [0.3, 0.955, -0.5] : [0.34, 1.03, -0.45], n = 6;
  const G = []; // gövde: kalçadan omuza
  [[0, 0.15, 0.12], [0.15, 0.165, 0.13], [0.45, 0.165, 0.12], [0.75, 0.205, 0.13], [0.95, 0.2, 0.11], [1.06, 0.1, 0.08]].forEach(([t, rx, rz]) => {
    const r = [], y = B0[0] + (O[0] - B0[0]) * t, z = B0[1] + (O[1] - B0[1]) * t + (sp ? Math.sin(t * Math.PI) * 0.05 : 0), e = Math.atan2(B0[1] - O[1], O[0] - B0[0]);
    for(let i = 0; i < 10; i++){ const a = i / 10 * TAU, d = Math.sin(a) * rz; r.push([Math.cos(a) * rx, y + d * Math.sin(e), z + d * Math.cos(e)]); }
    G.push(r);
  });
  K.izgara(G, [tul, tul, renk, tul], true);
  [1, -1].forEach(s => {
    const kal = [s * 0.1, B0[0] - 0.02, B0[1]], diz = sp ? [s * 0.235, 0.74, -0.1] : [s * 0.23, 0.72, -0.16], ayak = sp ? [s * 0.2, 0.46, 0.3] : [s * 0.21, 0.4, -0.02], om = [s * 0.19, O[0] - 0.01, O[1]], dir = [s * (sp ? 0.31 : 0.33), (O[0] + EL[1]) / 2 - 0.05, (O[1] + EL[2]) / 2 + 0.06], el = [s * EL[0], EL[1], EL[2]];
    K.uzuv(tul, kal, diz, 0.095, 0.07); K.uzuv(tul2, diz, ayak, 0.07, 0.05); K.kure(renk, 0.055, 0.06, 0.05, diz[0] + s * 0.012, diz[1] + 0.012, diz[2] - 0.035);
    K.ekle(0x0b0d11, B(0.09, 0.075, 0.24), ayak[0], ayak[1] - 0.035, ayak[2] - 0.05); K.kure(tul, 0.085, 0.085, 0.085, ...om); K.uzuv(tul, om, dir, 0.072, 0.056); K.uzuv(renk, dir, el, 0.056, 0.044); K.kure(0x0b0d11, 0.05, 0.045, 0.055, ...el);
  });
  const kx = O[0] + (sp ? 0.17 : 0.2), kz = O[1] - (sp ? 0.12 : 0.02); // kask, ön taraf -z
  K.uzuv(tul, [0, O[0] + 0.02, O[1]], [0, kx - 0.05, kz + 0.02], 0.07, 0.065);
  K.kure(renk, 0.148, 0.162, 0.178, 0, kx, kz, 12, 9); K.ekle(renk, B(0.17, 0.085, 0.1), 0, kx - 0.09, kz - 0.115, 0.15);
  const V = []; [-0.03, 0.02, 0.065, 0.09].forEach((y, j) => { const r = []; for(let i = 0; i <= 8; i++){ const a = Math.PI + 0.4 + (Math.PI - 0.8) * i / 8, k = j % 3 ? 1.045 : 1.0, q = Math.sqrt(Math.max(0, 1 - y * y / 0.0262)); r.push([Math.cos(a) * 0.15 * k * q, kx + y, kz + Math.sin(a) * 0.182 * k * q]); } V.push(r); });
  K.izgara(V, [0x0c1622], false); K.ekle(0xf8fafc, B(0.035, 0.012, 0.24), 0, kx + 0.156, kz + 0.02);
  if(sp) K.kure(tul2, 0.07, 0.1, 0.08, 0, O[0] - 0.02, O[1] + 0.11, 8, 6); // tulum kamburu
  return INSAN_CACHE[key] = K.bitir();
}
function gercekMotor(g, renk, modelId){
  const {geo, bilgi: a} = motoModeli(modelId);
  const mal = {boya: aracBoyasi(renk), cam: ARAC_CAM, koyu: M(0x1b1f27), izgara: DARK_GRILLE_M, krom: CHROME_M, gumus: M(0x8d96a3), altin: GOLD_FORK_M, far: HEAD_M, stop: TAIL_M, turuncu: M(0xf97316), kirmizi: M(0xdc2626), yesil: M(0x4ade80), beyaz: M(0xf1f5f9), krem: M(0xf3ead6), kahve: M(0x5b3217), sari: TAXI_M};
  Object.keys(geo).forEach(k => { const m = new THREE.Mesh(geo[k], mal[k]); if(k === 'far' || k === 'stop') m.name = k; g.add(m); });
  if(a.plaka) addTo(g, GEO.plate, PLATE_M, 0, a.plaka[0], a.plaka[1]).scale.set(0.6, 1, 1);
  const j = motoJant(a.jant), jm = a.jantM ? mal[a.jantM] : modelId === 'scooter' || modelId === 'kurye_motor' ? mal.gumus : GOLD_FORK_M;
  [0.92, -0.92].forEach(z => {
    const w = addTo(g, j.lastik, TIRE_M, 0, 0.36, z);
    w.name = 'wheel'; if(z < 0) w.scale.x = 0.82;
    addTo(w, j.jant, jm, 0, 0, 0); addTo(w, j.fren, CHROME_M, 0, 0, 0); if(j.tel) addTo(w, j.tel, CHROME_M, 0, 0, 0);
  });
  addTo(g, biniciGeo(renk, a.binici), KARMA_M, 0, 0, 0).name = 'motoRider';
}
yap.motor = (id, renk) => { const g = new THREE.Group(); gercekMotor(g, renk, id); return g; };
yap.heli = () => {
const heliMesh = new THREE.Group();
const heliSkidMat = M(0x334155);
const heliBodyMat = M(0x0284c7);
const heliWhiteMat = M(0xf8fafc);
const heliGoldMat = M(0xfacc15);
const heliDarkMat = M(0x111827);
const heliGlassMat = M(0x7dd3fc);
// 1) Kavisli Boru İniş Kızakları (Landing Skids) ve Eğimli Destek Dikmeleri
[-0.95, 0.95].forEach(sx => {
  const skidTube = addTo(heliMesh, new THREE.CylinderGeometry(0.055, 0.055, 3.6, 8), heliSkidMat, sx, 0.08, 0.15);
  skidTube.rotation.x = Math.PI / 2;
  const skidTip = addTo(heliMesh, new THREE.CylinderGeometry(0.05, 0.055, 0.48, 8), heliSkidMat, sx, 0.19, 2.08);
  skidTip.rotation.x = Math.PI / 2 - 0.52;
  [-0.85, 0.85].forEach(sz => {
    const strut = addTo(heliMesh, new THREE.CylinderGeometry(0.045, 0.045, 0.68, 6), heliSkidMat, sx * 0.78, 0.36, sz);
    strut.rotation.z = sx > 0 ? 0.38 : -0.38;
  });
  // Biniş basamağı
  addTo(heliMesh, B(0.18, 0.03, 0.95), heliDarkMat, sx * 0.92, 0.32, 0.25);
});
// 2) Aerodinamik Gözyaşı Damlası Gövde & Yuvarlak Burunlu Cam Kokpit (Bubble Canopy)
const heliCabin = addTo(heliMesh, new THREE.SphereGeometry(1.0, 12, 10), heliBodyMat, 0, 1.08, 0.15);
heliCabin.scale.set(0.95, 0.76, 1.65);
const heliBelly = addTo(heliMesh, new THREE.SphereGeometry(0.96, 12, 8), heliWhiteMat, 0, 0.82, 0.20);
heliBelly.scale.set(0.88, 0.42, 1.55);
// Yuvarlak bombeli ön kokpit camı ve yan pencereler
const heliCanopy = addTo(heliMesh, new THREE.SphereGeometry(0.92, 12, 10), heliGlassMat, 0, 1.15, 0.82);
heliCanopy.scale.set(0.88, 0.68, 1.15);
// Kokpit cam çerçeve direkleri ve yan kapı pencereleri
addTo(heliMesh, B(0.05, 0.68, 0.85), heliDarkMat, 0, 1.24, 1.48).rotation.x = 0.55;
[-0.89, 0.89].forEach(wx => {
  addTo(heliMesh, B(0.06, 0.44, 0.72), heliGlassMat, wx, 1.16, 0.25);
  addTo(heliMesh, B(0.06, 0.40, 0.58), heliGlassMat, wx * 0.94, 1.16, -0.52);
  addTo(heliMesh, B(0.07, 0.12, 2.55), heliGoldMat, wx * 0.96, 0.90, 0.10); // Yan altın-beyaz yarış şeridi
});
// 3) Üst Türbin Motor Yatağı ve Çift Egzoz Çıkışı
const heliEnginePod = addTo(heliMesh, new THREE.CylinderGeometry(0.36, 0.44, 1.85, 10), heliWhiteMat, 0, 1.72, -0.25);
heliEnginePod.rotation.x = Math.PI / 2;
addTo(heliMesh, new THREE.CylinderGeometry(0.28, 0.34, 0.35, 8), heliDarkMat, 0, 1.72, 0.68).rotation.x = Math.PI / 2; // Ön hava girişi
[-0.18, 0.18].forEach(ex => {
  const exh = addTo(heliMesh, new THREE.CylinderGeometry(0.11, 0.13, 0.36, 8), M(0x475569), ex, 1.74, -1.22);
  exh.rotation.x = Math.PI / 2 + 0.18;
});
// 4) İnce Uzun Konik Kuyruk Borusu (Tail Boom), Yatay Dengeleyici ve Eğimli Kuyruk Dikmesi (Fin)
const heliTailBoom = addTo(heliMesh, new THREE.CylinderGeometry(0.11, 0.32, 3.85, 10), heliBodyMat, 0, 1.26, -2.75);
heliTailBoom.rotation.x = Math.PI / 2 - 0.04;
addTo(heliMesh, B(1.45, 0.05, 0.34), heliGoldMat, 0, 1.28, -3.35); // Yatay dengeleyici kanatçıklar (Horizontal Stabilizer)
[-0.72, 0.72].forEach(fx => {
  addTo(heliMesh, B(0.04, 0.28, 0.36), heliBodyMat, fx, 1.32, -3.35);
});
const heliTailFin = addTo(heliMesh, B(0.10, 1.25, 0.58), heliBodyMat, 0, 1.65, -4.48); // Kuyruk dikey kanadı (Vertical Fin)
heliTailFin.rotation.x = -0.28;
const heliFinTip = addTo(heliMesh, B(0.11, 0.35, 0.42), heliGoldMat, 0, 2.22, -4.64);
heliFinTip.rotation.x = -0.28;
// 5) Ana Rotor Göbeği (Swashplate) ve 4 Kanatlı Dönen Ana Pervane (heliMainRotor)
addTo(heliMesh, new THREE.CylinderGeometry(0.10, 0.14, 0.46, 8), heliSkidMat, 0, 2.10, 0.05);
addTo(heliMesh, new THREE.CylinderGeometry(0.22, 0.22, 0.08, 8), heliDarkMat, 0, 2.02, 0.05);
const heliMainRotor = new THREE.Group();
heliMainRotor.position.set(0, 2.32, 0.05);
addTo(heliMainRotor, new THREE.CylinderGeometry(0.20, 0.24, 0.14, 8), heliDarkMat, 0, 0, 0);
addTo(heliMainRotor, new THREE.CylinderGeometry(0.10, 0.14, 0.10, 8), heliGoldMat, 0, 0.10, 0);
// Ana pervane kanatları + sarı güvenlik uçları
addTo(heliMainRotor, B(7.8, 0.035, 0.26), heliDarkMat, 0, 0.02, 0);
addTo(heliMainRotor, B(0.26, 0.035, 7.8), heliDarkMat, 0, 0.02, 0);
[-3.75, 3.75].forEach(tip => {
  addTo(heliMainRotor, B(0.32, 0.04, 0.27), heliGoldMat, tip, 0.02, 0);
  addTo(heliMainRotor, B(0.27, 0.04, 0.32), heliGoldMat, 0, 0.02, tip);
});
heliMesh.add(heliMainRotor);
// 6) Arka Kuyruk Pervanesi (heliTailRotor) ve Kuyruk Rotor Göbeği
addTo(heliMesh, new THREE.CylinderGeometry(0.08, 0.08, 0.24, 8), heliSkidMat, 0.12, 1.78, -4.55).rotation.z = Math.PI / 2;
const heliTailRotor = new THREE.Group();
heliTailRotor.position.set(0.22, 1.78, -4.55);
addTo(heliTailRotor, new THREE.CylinderGeometry(0.09, 0.09, 0.08, 8), heliGoldMat, 0, 0, 0).rotation.z = Math.PI / 2;
addTo(heliTailRotor, B(0.03, 1.45, 0.14), heliDarkMat, 0, 0, 0);
addTo(heliTailRotor, B(0.03, 0.14, 1.45), heliDarkMat, 0, 0, 0);
[-0.66, 0.66].forEach(tt => {
  addTo(heliTailRotor, B(0.035, 0.16, 0.15), M(0xef4444), 0, tt, 0);
  addTo(heliTailRotor, B(0.035, 0.15, 0.16), M(0xef4444), 0, 0, tt);
});
heliMesh.add(heliTailRotor);
// Gece uçuş seyrüsefer ışıkları (Kırmızı sol, Yeşil sağ, Beyaz kuyruk) + Burun Altı Güçlü Projektör Spot Işığı (Searchlight)
addTo(heliMesh, B(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({color: 0xef4444, fog: false}), -0.95, 0.88, 0.65);
addTo(heliMesh, B(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({color: 0x22c55e, fog: false}), 0.95, 0.88, 0.65);
addTo(heliMesh, B(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({color: 0xffffff, fog: false}), 0, 2.32, -4.72);
// Burun altı projektör lambası, ışık hüzmesi konisi ve yerdeki aydınlatma halkası
return {govde: heliMesh, pervane: heliMainRotor, kuyruk: heliTailRotor};
};
yap.tekne = () => {
const boatMesh = new THREE.Group();
const boatHullMat = M(0xf8fafc), boatStripeMat = M(0x0284c7), boatGoldMat = M(0xfacc15), boatDeckMat = M(0xb45309), boatDarkMat = M(0x1e293b), boatChromeMat = M(0xcbd5e1), boatGlassMat = M(0x7dd3fc);
// 1) Derin V-Omurga Alt Gövde (Keel) ve Çok Kademeli Aerodinamik Yan Gövde (+Z ileri yön)
addTo(boatMesh, B(1.85, 0.28, 4.1), M(0x0f172a), 0, 0.14, -0.2); // Su altı koyu omurga
addTo(boatMesh, B(2.26, 0.56, 3.85), boatHullMat, 0, 0.44, -0.25); // Ana beyaz gövde
// Kademeli sivri burun (Bow) ve burun altı V-kesiti
const boatBow = addTo(boatMesh, new THREE.ConeGeometry(1.18, 2.35, 4), boatHullMat, 0, 0.46, 2.50);
boatBow.rotation.x = Math.PI / 2;
boatBow.rotation.y = Math.PI / 4;
const boatBowKeel = addTo(boatMesh, new THREE.ConeGeometry(0.95, 2.1, 4), M(0x0f172a), 0, 0.22, 2.35);
boatBowKeel.rotation.x = Math.PI / 2;
boatBowKeel.rotation.y = Math.PI / 4;
// Yan mavi & altın yarış şeritleri + siyah kauçuk usturmaça (Rub Rail)
addTo(boatMesh, B(2.32, 0.14, 3.80), boatStripeMat, 0, 0.52, -0.25);
addTo(boatMesh, B(2.34, 0.05, 3.82), boatGoldMat, 0, 0.42, -0.25);
addTo(boatMesh, B(2.35, 0.06, 3.88), boatDarkMat, 0, 0.68, -0.25);
// 2) Çizgili Tik Ağacı Güverte (Teak Deck), Ön Güneşlenme Minderi ve Küpeşte Korkulukları
addTo(boatMesh, B(2.04, 0.08, 3.65), boatDeckMat, 0, 0.70, -0.25);
[-0.6, -0.2, 0.2, 0.6].forEach(tx => {
  addTo(boatMesh, B(0.03, 0.085, 3.60), M(0x78350f), tx, 0.702, -0.25); // Tik ağacı çizgileri
});
// Ön burun güneşlenme yatağı (Sunpad) ve krom burun korkulukları (Bow Rails)
addTo(boatMesh, B(1.45, 0.14, 1.35), M(0xffffff), 0, 0.76, 1.55);
[-0.88, 0.88].forEach(rx => {
  const rail = addTo(boatMesh, new THREE.CylinderGeometry(0.025, 0.025, 2.2, 6), boatChromeMat, rx, 0.90, 1.35);
  rail.rotation.x = Math.PI / 2;
  rail.rotation.z = rx > 0 ? 0.22 : -0.22;
  addTo(boatMesh, new THREE.CylinderGeometry(0.022, 0.022, 0.22, 6), boatChromeMat, rx, 0.80, 0.55);
  addTo(boatMesh, new THREE.CylinderGeometry(0.022, 0.022, 0.22, 6), boatChromeMat, rx * 0.72, 0.80, 2.15);
  // Yanlarda asılı silindirik usturmaça balonları (Fenders)
  addTo(boatMesh, new THREE.CylinderGeometry(0.10, 0.10, 0.42, 8), boatStripeMat, rx * 1.34, 0.42, -0.35);
  addTo(boatMesh, new THREE.CylinderGeometry(0.10, 0.10, 0.42, 8), boatStripeMat, rx * 1.34, 0.42, -1.35);
});
// 3) Panoramik Eğimli Ön ve Yan Rüzgâr Camları (Wrap-around Windshield) + Krom Çerçeve
const boatGlassF = addTo(boatMesh, B(1.88, 0.52, 0.06), boatGlassMat, 0, 0.96, 0.72);
boatGlassF.rotation.x = -0.48;
addTo(boatMesh, B(1.92, 0.05, 0.08), boatChromeMat, 0, 1.18, 0.60); // Üst krom çerçeve
[-0.92, 0.92].forEach(gx => {
  const sideG = addTo(boatMesh, B(0.06, 0.44, 0.82), boatGlassMat, gx, 0.92, 0.28);
  sideG.rotation.z = gx > 0 ? 0.12 : -0.12;
});
// 4) Kaptan Kokpiti, Gösterge Paneli, Krom Dümen ve Gaz Kolu
addTo(boatMesh, B(0.78, 0.56, 0.52), boatDarkMat, 0.44, 0.88, 0.32); // Kaptan konsolu
addTo(boatMesh, B(0.62, 0.22, 0.06), new THREE.MeshBasicMaterial({color: 0x38bdf8}), 0.44, 1.06, 0.06); // Dijital deniz radarı ekranı
addTo(boatMesh, new THREE.CylinderGeometry(0.20, 0.20, 0.05, 10).rotateX(Math.PI / 3), boatChromeMat, 0.44, 1.06, -0.02); // Krom yat dümeni
addTo(boatMesh, B(0.08, 0.22, 0.08), M(0xef4444), 0.82, 1.04, 0.18).rotation.x = 0.35; // Kırmızı gaz kolu (Throttle)
// 5) Lüks Kapitone Deri Koltuklar (2 Ön Kaptan Koltuğu + Arka U-Oturma Grubu ve Masa)
[-0.48, 0.48].forEach(sx => {
  addTo(boatMesh, B(0.62, 0.34, 0.56), M(0xffffff), sx, 0.86, -0.42); // Ön koltuk oturak
  addTo(boatMesh, B(0.62, 0.52, 0.16), M(0xf1f5f9), sx, 1.10, -0.64); // Ön koltuk sırtlık
  addTo(boatMesh, B(0.58, 0.14, 0.14), boatStripeMat, sx, 1.38, -0.64); // Mavi başlık
});
// Arka VIP U-koltuk ve güneşlenme minderleri
addTo(boatMesh, B(1.88, 0.34, 0.65), M(0xffffff), 0, 0.86, -1.62);
addTo(boatMesh, B(1.88, 0.48, 0.18), boatStripeMat, 0, 1.08, -1.90);
[-0.78, 0.78].forEach(ux => {
  addTo(boatMesh, B(0.36, 0.34, 0.75), M(0xffffff), ux, 0.86, -1.15);
});
// 6) Sportif Radar Kemeri (Roll Bar / Bimini T-Top), Seyrüsefer Işıkları ve Türk Bayrağı
[-0.96, 0.96].forEach(ax => {
  const arch = addTo(boatMesh, B(0.10, 1.35, 0.28), boatHullMat, ax, 1.32, -0.95);
  arch.rotation.x = -0.22;
});
addTo(boatMesh, B(2.04, 0.12, 0.42), boatHullMat, 0, 1.96, -1.10); // Üst radar köprüsü
addTo(boatMesh, new THREE.CylinderGeometry(0.28, 0.32, 0.14, 10), boatHullMat, 0, 2.08, -1.10); // Garmin Deniz Radarı kubbesi
addTo(boatMesh, B(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({color: 0xef4444}), -1.02, 1.96, -1.10); // İskele kırmızı fener
addTo(boatMesh, B(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({color: 0x22c55e}), 1.02, 1.96, -1.10);  // Sancak yeşil fener
// Kıç yüzme platformu (Swim Platform), katlanır deniz merdiveni ve Çift V8 Dıştan Takma Motor (Twin Outboard Engines)
addTo(boatMesh, B(1.96, 0.10, 0.58), boatDeckMat, 0, 0.38, -2.32); // Arka yüzme platformu
[-0.42, 0.42].forEach(mx => {
  addTo(boatMesh, B(0.46, 0.82, 0.54), boatDarkMat, mx, 0.62, -2.55); // V8 motor gövdesi
  addTo(boatMesh, B(0.48, 0.16, 0.56), M(0xef4444), mx, 0.96, -2.55); // Kırmızı motor üst şeridi
  addTo(boatMesh, new THREE.CylinderGeometry(0.06, 0.08, 0.45, 6), boatChromeMat, mx, 0.18, -2.58); // Pervane şaftı
});
// Arkada dalgalanan kırmızı bayrak
addTo(boatMesh, new THREE.CylinderGeometry(0.02, 0.02, 0.75, 6), boatChromeMat, -0.88, 1.12, -2.10).rotation.x = -0.3;
addTo(boatMesh, B(0.03, 0.28, 0.46), M(0xdc2626), -0.88, 1.36, -2.36);
// 💡 Tekne Ön Projektör Farları (Twin Bow Searchlights), Işık Hüzmesi ve Su Altı Mavi Neon LED Aydınlatması!
return boatMesh;
};
return yap;
})();
