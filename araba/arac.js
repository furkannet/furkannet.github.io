// Döner oyunundaki mavi spor arabanın modeli (index.html'den alındı)
function donerArabasi(boyaRengi){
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
const g = new THREE.Group();
gercekAraba(g, boyaRengi, 'sport', 'bugatti');
yarisSeridi(g, M(0x111111));
spoylerTak(g, M(0x111111));
return g;
}
