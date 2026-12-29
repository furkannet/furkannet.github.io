// Araba 2 modelleri: her araç tek parça örülür (az çizim çağrısı), ışık ve parlaklık köşe renklerine işlenir.
// Ön taraf -z, yer y=0. Ayrı parça olanlar: 'wheel' (teker), 'pervane', 'rotor'.
const MODEL = (() => {
const TAU = Math.PI * 2, RK = new THREE.Color();
const MAT = new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide});
const ISIK = new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide});
const SIYAH = 0x17191d, KOYU = 0x2a2f36, GRI = 0x6b7280, KROM = 0xcdd3da, BEYAZ = 0xf4f6f8, CAM = {s: 2, r: 0x1a2c3a};
const P = r => ({s: 1, r}), I = r => ({k: 'i', r}), YAP = r => ({s: 3, r});   // parlak boya, ışık, yaprak
const BOYA = {k: 'b', s: 1, r: 0xffffff};                                       // rengi malzemeden gelen boya (jip)
const FAR = I(0xfff6d8), STOP = I(0xe01f2d), SINYAL = I(0xff9a1f);
const sik = (v, a, b) => Math.max(a, Math.min(b, v));
const cizgide = (p, z) => {
  if(z <= p[0][0]) return p[0][1];
  for(let i = 1; i < p.length; i++) if(z <= p[i][0]) return p[i-1][1] + (p[i][1] - p[i-1][1]) * (z - p[i-1][0]) / (p[i][0] - p[i-1][0] || 1);
  return p[p.length - 1][1];
};
const iki = f => { f(-1); f(1); };

function yapici(){
  const kova = {n: {p: [], c: []}, b: {p: [], c: []}, i: {p: [], c: []}}, K = {kova}, o3 = new THREE.Object3D();
  const coz = r => {
    if(r && r.hazir) return r;
    const o = typeof r === 'object' ? r : {r}; RK.set(o.r);
    return {hazir: 1, k: o.k || 'n', s: o.s || 0, r: RK.r, g: RK.g, b: RK.b};
  };
  const uc = (q, a, b, c) => { const v = kova[q.k]; v.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); v.c.push(q); };
  const dik = (a, b, c) => { const x = b[0]-a[0], y = b[1]-a[1], z = b[2]-a[2], u = c[0]-a[0], v = c[1]-a[1], w = c[2]-a[2]; return [y*w - z*v, z*u - x*w, x*v - y*u]; };
  // dörtgen: yüzü m noktasından dışarı bakar
  const dort = (q, a, b, c, d, m) => {
    let n = dik(a, b, c); if(Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]) < 1e-7) n = dik(a, c, d);
    const e = (n[0] * ((a[0]+b[0]+c[0]+d[0]) / 4 - m[0]) + n[1] * ((a[1]+b[1]+c[1]+d[1]) / 4 - m[1]) + n[2] * ((a[2]+b[2]+c[2]+d[2]) / 4 - m[2]));
    if(e < 0){ uc(q, a, c, b); uc(q, a, d, c); } else { uc(q, a, b, c); uc(q, a, c, d); }
  };
  const orta = l => { const m = [0, 0, 0]; for(const v of l) for(let i = 0; i < 3; i++) m[i] += v[i] / l.length; return m; };
  // düz çokgen; yon: baktığı taraf
  K.cokgen = (r, l, yon) => { const q = coz(r), n = dik(l[0], l[1], l[2]), t = n[0]*yon[0] + n[1]*yon[1] + n[2]*yon[2] < 0; for(let i = 1; i + 1 < l.length; i++) t ? uc(q, l[0], l[i+1], l[i]) : uc(q, l[0], l[i], l[i+1]); };
  // halkaları birbirine örer; r sabit renk ya da (halka sırası, nokta sırası) => renk
  K.or = (r, H, kapali = true, kapak = true) => {
    const f = typeof r === 'function', q0 = f ? null : coz(r), n = H[0].length;
    for(let j = 1; j < H.length; j++){
      const A = H[j-1], C = H[j], m = orta(A.concat(C));
      for(let i = 0; i < (kapali ? n : n - 1); i++){ const k = (i + 1) % n; dort(f ? coz(r(j - 1, i)) : q0, A[i], A[k], C[k], C[i], m); }
    }
    if(kapak) for(const [j, d] of [[0, 1], [H.length - 1, H.length - 2]]){
      const m = orta(H[j]), u = orta(H[d]), yon = [m[0]-u[0], m[1]-u[1], m[2]-u[2]], q = f ? coz(r(j ? j - 1 : 0, -1)) : q0;
      for(let i = 0; i < n; i++){ const a = H[j][i], b = H[j][(i + 1) % n], v = dik(m, a, b); v[0]*yon[0] + v[1]*yon[1] + v[2]*yon[2] < 0 ? uc(q, m, b, a) : uc(q, m, a, b); }
    }
  };
  // z boyunca yuvarlak gövde. satır: [z, yarı en, yarı boy, merkez y, köşelilik (2 = elips), merkez x]
  K.tup = (r, S, seg = 12, kapak = true) => K.or(r, S.map(([z, w, h, y, us = 2, x = 0]) => {
    const l = []; for(let i = 0; i < seg; i++){ const t = (i + 0.5) / seg * TAU, c = Math.cos(t), s = Math.sin(t); l.push([x + Math.sign(c) * Math.pow(Math.abs(c), 2 / us) * w, y + Math.sign(s) * Math.pow(Math.abs(s), 2 / us) * h, z]); }
    return l;
  }), true, kapak);
  // kanat kesiti; satır: [x, y, ön kenar z, kord, kalınlık]. dikey: x ile y yer değişir (kuyruk)
  const PROFIL = [[0, 0], [0.07, 0.42], [0.28, 0.6], [0.62, 0.36], [1, 0.03], [1, -0.03], [0.6, -0.2], [0.25, -0.34], [0.06, -0.26]];
  K.kanat = (r, S, ayna = true) => { for(const s of ayna ? [1, -1] : [1]) K.or(r, S.map(([x, y, z, k, e]) => PROFIL.map(p => [s * x, y + p[1] * e, z + p[0] * k]))); };
  K.kuyruk = (r, S, ax = 0) => K.or(r, S.map(([y, z, k, e, x = 0]) => PROFIL.map(p => [ax + x + p[1] * e, y, z + p[0] * k])));
  K.ekle = (r, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    o3.position.set(x, y, z); o3.rotation.set(rx, ry, rz); o3.scale.set(sx, sy, sz); o3.updateMatrix();
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(o3.matrix).attributes.position.array, q = coz(r);
    for(let i = 0; i < g.length; i += 9) uc(q, [g[i], g[i+1], g[i+2]], [g[i+3], g[i+4], g[i+5]], [g[i+6], g[i+7], g[i+8]]);
  };
  // köşeleri pahlı kutu (küçük parçalarda düz kutu)
  K.kutu = (r, w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, pah = -1) => {
    const en = Math.min(w, h, d); if(pah < 0) pah = en < 0.12 ? 0 : Math.min(0.07, en * 0.2);
    if(!pah) return K.ekle(r, new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz);
    const bas = kova[coz(r).k].p.length, a = w / 2, b = h / 2, c = d / 2, H = (y_, q) => [[a-q, -c], [a, -c+pah], [a, c-pah], [a-q, c], [-a+q, c], [-a, c-pah], [-a, -c+pah], [-a+q, -c]].map(v => [v[0], y_, v[1]]);
    const dar = y_ => H(y_, pah).map(v => [v[0] * (a - pah) / a, v[1], v[2] * (c - pah) / c]);
    K.or(r, [dar(-b), H(-b + pah, pah), H(b - pah, pah), dar(b)]);
    K.tasi(kova[coz(r).k], bas, x, y, z, rx, ry, rz);
  };
  K.tasi = (v, bas, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => {
    o3.position.set(x, y, z); o3.rotation.set(rx, ry, rz); o3.scale.setScalar(s); o3.updateMatrix(); const e = o3.matrix.elements, p = v.p;
    for(let i = bas; i < p.length; i += 3){ const a = p[i], b = p[i+1], c = p[i+2]; p[i] = e[0]*a + e[4]*b + e[8]*c + e[12]; p[i+1] = e[1]*a + e[5]*b + e[9]*c + e[13]; p[i+2] = e[2]*a + e[6]*b + e[10]*c + e[14]; }
  };
  K.kutu2 = (r, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0, pah) => iki(s => K.kutu(r, w, h, d, s * x, y, z, rx, s * ry, s * rz, pah));
  K.sil = (r, r1, r2, h, x, y, z, eksen = 'y', seg = 12) => K.ekle(r, new THREE.CylinderGeometry(r1, r2, h, seg), x, y, z, eksen === 'z' ? -Math.PI / 2 : 0, 0, eksen === 'x' ? -Math.PI / 2 : 0);
  K.kure = (r, rx, ry, rz, x, y, z, a = 10, b = 8) => K.ekle(r, new THREE.SphereGeometry(1, a, b), x, y, z, 0, 0, 0, rx, ry, rz);
  K.halka = (r, R, t, x, y, z, rx = 0, ry = 0, a = 5, b = 12) => K.ekle(r, new THREE.TorusGeometry(R, t, a, b), x, y, z, rx, ry);
  K.boru = (r, a, b, k = 0.03, seg = 5, k2 = k) => {
    const d = new THREE.Vector3(b[0]-a[0], b[1]-a[1], b[2]-a[2]), L = d.length(), g = new THREE.CylinderGeometry(k2, k, L, seg);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())));
    K.ekle(r, g, (a[0]+b[0]) / 2, (a[1]+b[1]) / 2, (a[2]+b[2]) / 2);
  };
  K.hat = (r, l, k, seg) => { for(let i = 1; i < l.length; i++) K.boru(r, l[i-1], l[i], k, seg); };
  K.korkuluk = (r, l, h, k = 0.025) => { K.hat(r, l.map(p => [p[0], p[1] + h, p[2]]), k, 4); for(const p of l) K.boru(r, p, [p[0], p[1] + h, p[2]], k * 0.8, 4); };
  // yan yüzeye oturan çokgen, iki tarafta. l: [[z, y]..]
  K.yan = (r, x, l) => iki(s => K.cokgen(r, l.map(q => [s * (q[2] === undefined ? x : q[2]), q[1], q[0]]), [s, 0, 0]));
  const koseli = (a1, a2, b1, b2, k) => [[a1+k, b1], [a2-k, b1], [a2, b1+k], [a2, b2-k], [a2-k, b2], [a1+k, b2], [a1, b2-k], [a1, b1+k]];
  K.pencere = (r, x, z1, z2, y1, y2, k = 0.07) => K.yan(r, x, koseli(z1, z2, y1, y2, k));
  // öne (yon -1) ya da arkaya (1) bakan levha; egim: y1..y2 arasında z kayması
  K.on = (r, z, x1, x2, y1, y2, k = 0.06, yon = -1, egim = 0) => K.cokgen(r, koseli(x1, x2, y1, y2, k).map(q => [q[0], q[1], z + egim * (q[1] - y1) / (y2 - y1)]), [0, 0, yon]);
  K.on2 = (r, z, x1, x2, y1, y2, k, yon) => { K.on(r, z, x1, x2, y1, y2, k, yon); K.on(r, z, -x2, -x1, y1, y2, k, yon); };
  // teker boşluklu kasa. o: ust [[z, y]], gen [[z, yarı en]], alt, aks [z..], R, ty, kose, bombe
  K.kasa = (r, o) => {
    const R = o.R || 0.68, ty = o.ty || 0.56, z0 = o.ust[0][0], z1 = o.ust[o.ust.length - 1][0], zs = new Set();
    o.ust.concat(o.gen).forEach(q => zs.add(q[0]));
    for(const a of o.aks || []){ for(let k = 0; k <= 8; k++) zs.add(a - (R - 0.001) * Math.cos(k * Math.PI / 8)); zs.add(a - R - 0.002); zs.add(a + R + 0.002); }
    const H = [...zs].filter(z => z >= z0 && z <= z1).sort((a, b) => a - b).map(z => {
      let b = o.alt; for(const a of o.aks || []){ const d = Math.abs(z - a); if(d < R) b = Math.max(b, ty + Math.sqrt(R * R - d * d)); }
      const s = cizgide(o.ust, z), w = cizgide(o.gen, z); b = Math.min(b, s - 0.06);
      const k = Math.min(o.kose === undefined ? 0.14 : o.kose, (s - b) * 0.45), t = o.bombe === undefined ? 0.04 : o.bombe;
      const l = [[w * 0.97, b], [w, b + (s - b) * 0.22], [w, s - k], [w - k * 0.3, s - k * 0.3], [w - k, s], [w * 0.5, s + t * 0.8]], l2 = l.map(q => [-q[0], q[1]]).reverse();
      return [...l, [0, s + t], ...l2].map(q => [q[0], q[1], z]);
    });
    K.or(r, H);
    for(const a of o.aks || []) K.kutu(SIYAH, (cizgide(o.gen, a) - 0.42) * 2, ty + R - o.alt, R * 2.1, 0, (o.alt + ty + R) / 2, a, 0, 0, 0, 0);
    if(o.dudak !== 0) for(const a of o.aks || []){ // çamurluk dudağı
      const x = cizgide(o.gen, a) + 0.03, N = (k, q) => { const t = k * Math.PI / 8; return [a - q * Math.cos(t), ty + q * Math.sin(t)]; };
      iki(s => { for(let k = 0; k < 8; k++){ const A = N(k, R - 0.02), B_ = N(k + 1, R - 0.02), C = N(k + 1, R + 0.07), D = N(k, R + 0.07); const v = (q, xx) => [s * xx, q[1], q[0]];
        K.cokgen(o.dudak || KOYU, [v(A, x), v(B_, x), v(C, x), v(D, x)], [s, 0, 0]); K.cokgen(o.dudak || KOYU, [v(D, x), v(C, x), v(C, x - 0.06), v(D, x - 0.06)], [0, 1, 0]); } });
    }
  };
  // tekne gövdesi. satır: [z, yarı en, güverte y, omurga y, burun eğimi]; renk (halka, sıra 0 dip .. 4 üst kenar)
  K.tekne = (r, S, guverte, dus = 0.15) => {
    const yari = ([z, w, yg, yk, e = 0]) => { const h = yg - yk; return [[0, 0], [w * 0.5, 0.1], [w * 0.84, 0.34], [w * 0.95, 0.66], [w, 0.9], [w * 1.015, 1]].map(q => [q[0], yk + q[1] * h, z + e * (1 - q[1])]); };
    const H = S.map(q => { const y = yari(q), a = y.slice(1).map(v => [-v[0], v[1], v[2]]).reverse(); return [...a, ...y]; });
    K.or((j, i) => i < 0 ? r(j, 2) : r(j, i < 5 ? 4 - i : i - 5), H, false, false);
    const son = H[H.length - 1]; K.cokgen(r(0, 2), son, [0, 0, 1]);
    const kt = q => { const x = Math.max(0, q[1] - 0.09), y = q[2] - dus; return [[-x, y, q[0]], [x, y, q[0]]]; };
    for(let j = 1; j < S.length; j++){ const a = kt(S[j-1]), b = kt(S[j]); K.cokgen(guverte, [a[0], a[1], b[1], b[0]].filter((v, i) => i !== 1 || a[0][0] !== a[1][0]), [0, 1, 0]); }
  };
  // tekerlek: kesit döndürülür. l: [[yarıçap, x]..] dışta soldan sağa
  K.torna = (r, l, seg = 14) => { for(let i = 0; i < seg; i++){ const a = i / seg * TAU, b = (i + 1) / seg * TAU, N = (q, t) => [q[1], q[0] * Math.cos(t), q[0] * Math.sin(t)];
    for(let j = 1; j < l.length; j++){ const q = coz(r(j - 1, i)), A = N(l[j-1], a), B_ = N(l[j-1], b), C = N(l[j], b), D = N(l[j], a); if(l[j-1][0] > 0.001) uc(q, A, B_, C); if(l[j][0] > 0.001) uc(q, A, C, D); } } };
  // yaprak öbeği
  K.yumak = (r, R, x, y, z, det = 0, sy = 0.85) => {
    const g = new THREE.IcosahedronGeometry(1, det), a = g.attributes.position.array;
    for(let i = 0; i < a.length; i += 3){ const v = 1 + 0.16 * Math.sin(a[i] * 7.1 + x * 3) * Math.cos(a[i+1] * 6.3 + a[i+2] * 5.7 + z); a[i] *= v; a[i+1] *= v; a[i+2] *= v; }
    K.ekle(YAP(r), g, x, y, z, 0, x * 5, 0, R, R * sy, R);
  };
  // bitmiş geometri: açısı yakın yüzler yumuşak ışıklanır, renge gölge ve parlaklık işlenir
  const geoYap = (v, y0, y1, esik, duz) => {
    const p = v.p, n = p.length / 9, nor = new Float32Array(p.length), ren = new Float32Array(p.length), yuz = [], H = new Map();
    const an = i => (Math.round(p[i] * 200) + 8192) * 268435456 + (Math.round(p[i+1] * 200) + 8192) * 16384 + Math.round(p[i+2] * 200) + 8192;
    for(let t = 0; t < n; t++){
      const i = t * 9, f = dik([p[i], p[i+1], p[i+2]], [p[i+3], p[i+4], p[i+5]], [p[i+6], p[i+7], p[i+8]]); f.push(Math.hypot(f[0], f[1], f[2]) || 1e-9); yuz.push(f);
      for(let k = 0; k < 3; k++){ const a = an(i + k * 3); let l = H.get(a); if(!l) H.set(a, l = []); l.push(f); }
    }
    for(let t = 0; t < n; t++){ const q = v.c[t], f = yuz[t]; for(let k = 0; k < 3; k++){
      const i = t * 9 + k * 3; let a = 0, b = 0, c = 0;
      for(const o of H.get(an(i))) if((f[0]*o[0] + f[1]*o[1] + f[2]*o[2]) / (f[3] * o[3]) > (q.s === 3 ? 0.1 : esik)){ a += o[0]; b += o[1]; c += o[2]; }
      const u = Math.hypot(a, b, c) || 1, ny = b / u, y = p[i+1]; nor[i] = a / u; nor[i+1] = ny; nor[i+2] = c / u;
      const yu = sik((y - y0) / Math.max(0.6, (y1 - y0) * 0.35), 0, 1), ao = duz ? 1 : 0.72 + 0.28 * yu;
      let R = q.r, G = q.g, B = q.b;
      if(v === kova.i){}
      else if(q.s === 2){ const m = Math.pow(sik(0.3 + ny * 0.75 + (y - y0) / (y1 - y0 || 1) * 0.3, 0, 1), 1.6); R = 0.07 + 0.4 * m; G = 0.13 + 0.5 * m; B = 0.19 + 0.58 * m; }
      else if(q.s === 3){ const m = (0.76 + 0.42 * (ny * 0.5 + 0.5)) * (0.8 + 0.34 * (y - y0) / (y1 - y0 || 1)); R *= m; G *= m; B *= m * 0.95; }
      else { const m = ao * (0.95 + 0.08 * ny), h = q.s === 1 ? Math.exp(-Math.pow((ny - 0.6) / 0.2, 2)) : 0; R = R * (m + h * 0.26) + h * 0.07; G = G * (m + h * 0.26) + h * 0.07; B = B * (m + h * 0.26) + h * 0.08; }
      ren[i] = R; ren[i+1] = G; ren[i+2] = B;
    } }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(ren, 3));
    return g;
  };
  const sinir = () => { let a = 1e9, b = -1e9; for(const k in kova){ const p = kova[k].p; for(let i = 1; i < p.length; i += 3){ if(p[i] < a) a = p[i]; if(p[i] > b) b = p[i]; } } return [a, b]; };
  K.geo = (esik = 0.8, duz = false) => { const [a, b] = sinir(); return geoYap(kova.n, a, b, esik, duz); };
  K.bitir = (g = new THREE.Group(), boyaM = MAT) => { const [a, b] = sinir(); for(const [k, m] of [['n', MAT], ['b', boyaM], ['i', ISIK]]) if(kova[k].p.length) g.add(new THREE.Mesh(geoYap(kova[k], a, b, 0.8, false), m)); return g; };
  return K;
}

// ===== tekerlekler =====
const TEKER = {};
function tekerGeo(tip){
  if(TEKER[tip]) return TEKER[tip];
  const K = yapici(), w = tip === 'cift' ? 0.3 : tip === 'yaris' ? 0.24 : 0.2, jr = tip === 'yaris' ? 0.36 : tip === 'arazi' ? 0.29 : 0.34, jant = tip === 'yaris' ? 0x2b2f36 : 0xc3c9d1;
  K.torna((j, i) => { const a = Math.min(j, 10 - j); return a < 3 ? (a === 1 && i % 2 && tip !== 'yaris' ? 0x4b5563 : jant) : a === 3 ? (tip === 'yaris' ? 0xfacc15 : KOYU) : a === 4 ? 0x1b1e22 : i % 2 ? 0x15171a : 0x262a30; },
    [[0, -w*0.9], [0.13, -w*0.95], [jr*0.62, -w*0.55], [jr, -w*0.98], [jr+0.05, -w*1.04], [0.51, -w], [0.51, w], [jr+0.05, w*1.04], [jr, w*0.98], [jr*0.62, w*0.55], [0.13, w*0.95], [0, w*0.9]].map(q => q[0] === 0.51 ? [0.56, q[1] * 0.86] : q), 14);
  iki(s => { for(let i = 0; i < 6; i++){ const t = i / 6 * TAU; K.sil(tip === 'yaris' ? 0x9ca3af : SIYAH, 0.022, 0.022, 0.03, s * w * 0.93, Math.cos(t) * 0.09, Math.sin(t) * 0.09, 'x', 5); if(tip === 'yaris' || tip === 'arazi') K.kutu(tip === 'yaris' ? 0x9ca3af : 0xd7dce2, 0.035, jr * 0.75, 0.07, s * w * 0.8, Math.cos(t) * jr * 0.52, Math.sin(t) * jr * 0.52, t, 0, 0, 0); } });
  if(tip === 'arazi') for(let i = 0; i < 12; i++){ const t = (i + 0.5) / 12 * TAU; for(const x of [-0.12, 0.12]) K.kutu(0x1c1f23, 0.17, 0.07, 0.13, x, Math.cos(t + x) * 0.565, Math.sin(t + x) * 0.565, t + x, 0, 0, 0); }
  return TEKER[tip] = K.geo(0.7, true);
}
function teker(g, x, z, tip = 'kamyon', y = 0.56){ const m = new THREE.Mesh(tekerGeo(tip), MAT); m.name = 'wheel'; m.position.set(x, y, z); g.add(m); return m; }
const tekerler = (g, x, zler, tip) => { for(const z of zler) iki(s => teker(g, s * x, z, tip)); };

// ===== ortak kabin parçaları =====
function farlar(K, z, x1, x2, y1, y2){ K.on2(SIYAH, z - 0.012, x1 - 0.04, x2 + 0.04, y1 - 0.04, y2 + 0.04, 0.05); K.on2(FAR, z - 0.024, x1, x2 - 0.09, y1, y2, 0.04); K.on2(SINYAL, z - 0.024, x2 - 0.07, x2, y1, y2, 0.02); }
function stoplar(K, z, x1, x2, y1, y2){ K.on2(SIYAH, z + 0.012, x1 - 0.03, x2 + 0.03, y1 - 0.03, y2 + 0.03, 0.03, 1); K.on2(STOP, z + 0.024, x1, x2, y1 + (y2 - y1) * 0.35, y2, 0.03, 1); K.on2(SINYAL, z + 0.024, x1, x2, y1, y1 + (y2 - y1) * 0.28, 0.02, 1); }
function izgara(K, z, w, y1, y2, n, r = KROM){ K.on(SIYAH, z - 0.012, -w, w, y1, y2, 0.06); for(let i = 0; i < n; i++) K.kutu(r, w * 1.86, 0.03, 0.035, 0, y1 + (y2 - y1) * (i + 0.5) / n, z - 0.025); }
function amblem(K, z, y, R = 0.13){ K.halka(KROM, R, 0.022, 0, y, z); K.cokgen(KROM, [[0, y + R * 0.8, z - 0.01], [R * 0.55, y - R * 0.5, z - 0.01], [0, y - R * 0.1, z - 0.01]], [0, 0, -1]); K.cokgen(KROM, [[0, y + R * 0.8, z - 0.01], [0, y - R * 0.1, z - 0.01], [-R * 0.55, y - R * 0.5, z - 0.01]], [0, 0, -1]); }
function aynalar(K, x, y, z, h = 0.5){ iki(s => { K.boru(SIYAH, [s * (x - 0.05), y + h * 0.5, z], [s * (x + 0.2), y + h * 0.45, z - 0.1], 0.02, 4); K.boru(SIYAH, [s * (x - 0.05), y - h * 0.4, z], [s * (x + 0.2), y - h * 0.4, z - 0.1], 0.02, 4); K.kutu(SIYAH, 0.2, h, 0.1, s * (x + 0.24), y, z - 0.1); K.cokgen(CAM, [[s*(x+0.16), y-h*0.4, z-0.045], [s*(x+0.32), y-h*0.4, z-0.045], [s*(x+0.32), y+h*0.4, z-0.045], [s*(x+0.16), y+h*0.4, z-0.045]], [0, 0, 1]); }); }
function tepeLambasi(K, y, z, w = 1.5){ K.kutu(KOYU, w, 0.08, 0.32, 0, y, z); K.kutu(I(0xef3340), w * 0.4, 0.16, 0.26, -w * 0.27, y + 0.11, z, 0, 0, 0, 0.04); K.kutu(I(0x2f7bff), w * 0.4, 0.16, 0.26, w * 0.27, y + 0.11, z, 0, 0, 0, 0.04); K.kutu(BEYAZ, w * 0.1, 0.14, 0.24, 0, y + 0.1, z); }
const kapi = (K, x, z1, z2, y1, y2, kol) => { for(const z of [z1, z2]) K.yan(SIYAH, x, [[z - 0.008, y1], [z + 0.008, y1], [z + 0.008, y2], [z - 0.008, y2]]); K.kutu2(SIYAH, 0.04, 0.05, 0.2, x + 0.01, kol, z2 - 0.18); };
// önü dik kamyon kabini: z0 ön, z1 arka
function kamyonKabini(K, boya, z0, z1, ust, aks){
  K.kasa(boya, {alt: 0.62, aks, R: 0.7, kose: 0.16, ust: [[z0, 1.68], [z0 + 0.03, 1.76], [z0 + 0.3, ust - 0.16], [z0 + 0.55, ust - 0.02], [z1 - 0.1, ust], [z1, ust - 0.05]], gen: [[z0, 1.13], [z0 + 0.14, 1.23], [z1, 1.25]]});
  const eg = 0.27 / (ust - 0.16 - 1.76), cz = y => z0 + 0.03 + (y - 1.76) * eg - 0.02;
  K.on(SIYAH, cz(1.82), -1.09, 1.09, 1.82, ust - 0.24, 0.1, -1, cz(ust - 0.24) - cz(1.82)); K.on(CAM, cz(1.87) - 0.012, -1.04, 1.04, 1.87, ust - 0.29, 0.09, -1, cz(ust - 0.29) - cz(1.87));
  iki(s => K.boru(SIYAH, [s * 0.15, 1.86, cz(1.86) - 0.03], [s * 0.72, 2.2, cz(2.2) - 0.03], 0.014, 4));                     // silecek
  K.kutu(boya, 2.1, 0.07, 0.36, 0, ust - 0.12, z0 + 0.16, 0.25);                                                             // güneşlik
  K.yan(SIYAH, 1.262, [[z0 + 0.42, 1.78], [z1 - 0.42, 1.78], [z1 - 0.42, ust - 0.32], [z0 + 0.6, ust - 0.32]]); K.yan(CAM, 1.272, [[z0 + 0.48, 1.83], [z1 - 0.47, 1.83], [z1 - 0.47, ust - 0.37], [z0 + 0.64, ust - 0.37]]);
  kapi(K, 1.262, z0 + 0.36, z1 - 0.36, 1.2, ust - 0.22, 1.62);
  izgara(K, z0, 0.78, 1.12, 1.6, 5); amblem(K, z0 - 0.05, 1.36);
  K.kutu(KOYU, 2.46, 0.42, 0.3, 0, 0.78, z0 + 0.02); K.kutu(KROM, 1.2, 0.08, 0.05, 0, 0.72, z0 - 0.14); farlar(K, z0 - 0.13, 0.62, 1.12, 0.74, 0.92);
  for(const x of [-0.8, -0.4, 0.4, 0.8]) K.kutu(SINYAL, 0.12, 0.05, 0.06, x, ust + 0.05, z0 + 0.55);
  aynalar(K, 1.25, 2.15, z0 + 0.35, 0.6);
  K.kutu2(KOYU, 0.18, 0.07, 0.6, 1.2, 0.6, z0 + 0.35 + 0.45);
}
function sase(K, z0, z1, y = 0.92){ K.kutu2(SIYAH, 0.14, 0.26, z1 - z0, 0.45, y, (z0 + z1) / 2, 0, 0, 0, 0); for(let z = z0 + 0.4; z < z1; z += 0.9) K.kutu(SIYAH, 0.9, 0.12, 0.1, 0, y, z); }
function arkaCamurluk(K, zler, r = KOYU){ for(const z of zler) iki(s => { const N = (t, q) => [z - q * Math.cos(t), 0.56 + q * Math.sin(t)]; for(let k = 1; k < 7; k++){ const a = N(k * Math.PI / 8, 0.66), b = N((k + 1) * Math.PI / 8, 0.66); K.cokgen(r, [[s*0.92, a[1], a[0]], [s*1.46, a[1], a[0]], [s*1.46, b[1], b[0]], [s*0.92, b[1], b[0]]], [0, 1, 0]); } }); }

// ===== kamyon ve tır =====
function kamyon(renk){
  const g = new THREE.Group(), K = yapici(), b = P(renk);
  kamyonKabini(K, b, -2.86, -0.85, 3.12, [-1.9]);
  K.or(b, [[-2.1, 0.75, 0.06], [-1.5, 0.98, 0.36], [-0.9, 1.08, 0.58]].map(([z, w, h]) => [[-w, 3.1, z], [-w, 3.1 + h * 0.6, z], [-w * 0.86, 3.12 + h, z], [w * 0.86, 3.12 + h, z], [w, 3.1 + h * 0.6, z], [w, 3.1, z]])); // rüzgârlık
  sase(K, -0.9, 3); arkaCamurluk(K, [0.9, 2.2]);
  iki(s => { K.sil(0xaab2bd, 0.31, 0.31, 1.15, s * 0.98, 0.82, -0.3 + 0.12, 'z'); for(const z of [-0.5, 0.15]) K.sil(KOYU, 0.325, 0.325, 0.06, s * 0.98, 0.82, z, 'z'); }); // yakıt depoları
  K.sil(KROM, 0.075, 0.075, 2.2, 0.98, 2.2, -0.68, 'y', 10); K.sil(0x3b4048, 0.1, 0.1, 0.9, 0.98, 2.05, -0.68, 'y', 10); K.sil(KROM, 0.06, 0.09, 0.2, 0.98, 3.36, -0.66, 'y', 10); // egzoz
  K.sil(KOYU, 0.5, 0.55, 0.1, 0, 1.18, 1.55); K.kutu(0x3f454d, 1.3, 0.1, 1.1, 0, 1.1, 1.55); K.kutu(SIYAH, 0.16, 0.13, 0.6, 0, 1.2, 1.95);                                        // çeki tablası
  K.kutu(KOYU, 2.4, 0.14, 0.1, 0, 0.92, 3.04); stoplar(K, 3.09, 0.72, 1.12, 0.84, 1.0); K.kutu2(SIYAH, 0.5, 0.5, 0.03, 1.18, 0.5, 2.95);
  K.bitir(g); tekerler(g, 1.17, [-1.9]); tekerler(g, 1.17, [0.9, 2.2], 'cift'); return g;
}
// tır dorsesi: uzun beyaz kasa, önü çekicinin üstüne oturur, arkada 3 dingil. z=0 ortadaki dingil, çeki tablası z=-boy
function dorse(boy, renk){
  const g = new THREE.Group(), K = yapici(), b = P(renk), z0 = -boy - 1.6, z1 = 2.3, d = [-1.3, 0, 1.3];
  sase(K, -boy + 1.5, z1 - 0.1, 1.08);
  K.or(b, [z0, z0 + 0.08, z1 - 0.06, z1].map((z, i) => { const p = i % 3 ? 0 : 0.06, w = 1.28 - p, u = 3.95 - p; return [[-w, 1.34 + p, z], [-w, u - 0.1, z], [-w + 0.1, u, z], [w - 0.1, u, z], [w, u - 0.1, z], [w, 1.34 + p, z]]; }), true, false); // içi boş, arkası açık
  K.cokgen(b, [[-1.22, 1.4, z0], [-1.22, 3.79, z0], [-1.12, 3.89, z0], [1.12, 3.89, z0], [1.22, 3.79, z0], [1.22, 1.4, z0]], [0, 0, -1]); // ön duvar
  K.kutu2(0x9aa3ad, 2.58, 0.14, z1 - z0 - 0.1, 0, 1.33, (z0 + z1) / 2, 0, 0, 0, 0);                  // alt çerçeve
  K.kutu(SIYAH, 0.9, 0.08, 1.1, 0, 1.3, -boy);                                                         // çeki plakası
  iki(s => {
    K.boru(KOYU, [s * 0.8, 1.2, -boy + 3.6], [s * 0.8, 0.14, -boy + 3.6], 0.08, 6); K.kutu(KOYU, 0.36, 0.07, 0.36, s * 0.8, 0.12, -boy + 3.6); // park ayakları
    for(const y of [0.6, 0.92]) K.kutu2(0xaab2bd, 0.05, 0.12, boy - 6.4, 1.22 * s, y, (-boy + 4.1 - 2.3) / 2, 0, 0, 0, 0);   // yan koruma
    for(let z = z0 + 0.5; z < z1; z += 1.6) K.kutu2(I(0xffb020), 0.03, 0.06, 0.14, 1.29 * s, 1.44, z, 0, 0, 0, 0);
  });
  for(const s of [-1, 1]){ // arka kapılar (ayrı parça: 🧳 ile açılır)
    const kp = new THREE.Group(), C = yapici(); kp.name = s < 0 ? 'kapakSol' : 'kapakSag'; kp.position.set(s * 1.22, 0, z1 - 0.02);
    C.kutu(b, 1.21, 2.45, 0.06, -s * 0.61, 2.62, 0.02, 0, 0, 0, 0);
    for(const x of [0.42, 0.92]) C.boru(KROM, [-s * x, 1.45, 0.07], [-s * x, 3.8, 0.07], 0.022, 5);
    C.kutu(SIYAH, 0.015, 2.45, 0.02, -s * 1.215, 2.62, 0.05, 0, 0, 0, 0);
    C.bitir(kp); g.add(kp);
  }
  K.kutu(KOYU, 2.45, 0.16, 0.12, 0, 0.95, z1 + 0.04); stoplar(K, z1 + 0.11, 0.75, 1.15, 0.89, 1.02);
  arkaCamurluk(K, d); K.bitir(g); tekerler(g, 1.17, d, 'cift'); return g;
}
function romork(boy, renk){
  const g = new THREE.Group(), K = yapici(), b = P(renk), z0 = -boy * 0.54, z1 = boy * 0.24, tir = boy > 5, L = z1 - z0;
  sase(K, z0 + 0.2, z1, 1.06);
  K.or(b, [z0, z0 + 0.06, z1 - 0.06, z1].map((z, i) => { const p = i % 3 ? 0 : 0.05, w = 1.26 - p, u = 3.45 - p; return [[-w, 1.28 + p, z], [-w, u - 0.08, z], [-w + 0.08, u, z], [w - 0.08, u, z], [w, u - 0.08, z], [w, 1.28 + p, z]]; }));
  if(tir){ // soğutuculu dorse: oluklu yanlar, kırmızı-mavi şerit
    for(let z = z0 + 0.3; z < z1 - 0.1; z += 0.42) K.kutu2(0xd4d9df, 0.03, 1.95, 0.06, 1.262, 2.36, z, 0, 0, 0, 0);
    K.yan(P(0xdc2626), 1.28, [[z0 + 0.25, 1.95], [z1 - 0.2, 1.75], [z1 - 0.2, 2.1], [z0 + 0.25, 2.3]]); K.yan(P(0x1d4ed8), 1.282, [[z0 + 0.25, 1.75], [z1 - 0.2, 1.6], [z1 - 0.2, 1.7], [z0 + 0.25, 1.88]]);
    K.kutu(0xe5e7eb, 1.7, 1, 0.4, 0, 2.75, z0 - 0.2); K.sil(KOYU, 0.34, 0.34, 0.06, 0, 2.8, z0 - 0.41, 'z'); K.sil(GRI, 0.1, 0.1, 0.08, 0, 2.8, z0 - 0.42, 'z');
    iki(s => { K.boru(KOYU, [s * 0.75, 1.1, z0 + 1.6], [s * 0.75, 0.12, z0 + 1.6], 0.07, 6); K.kutu(KOYU, 0.36, 0.06, 0.36, s * 0.75, 0.1, z0 + 1.6); });
    for(const y of [0.62, 0.9]) K.kutu2(0xaab2bd, 0.05, 0.12, L * 0.42, 1.2, y, -boy * 0.26);
  } else { // brandalı römork: direkler ve branda bağları
    for(let i = 0; i <= 4; i++) K.kutu2(KOYU, 0.05, 2.05, 0.09, 1.27, 2.33, z0 + 0.06 + (L - 0.12) * i / 4, 0, 0, 0, 0);
    K.kutu2(0x4b5563, 0.06, 0.55, L, 1.27, 1.56, (z0 + z1) / 2, 0, 0, 0, 0);
    for(let i = 0; i < 9; i++) K.kutu2(0xe5e7eb, 0.02, 0.16, 0.04, 1.3, 1.9, z0 + L * (i + 0.5) / 9);
  }
  for(const x of [-0.02, 0.02]) K.kutu(SIYAH, 0.015, 1.9, 0.02, x, 2.35, z1 + 0.01);
  for(const x of [-0.8, -0.3, 0.3, 0.8]) K.boru(KROM, [x, 1.4, z1 + 0.05], [x, 3.3, z1 + 0.05], 0.022, 5);
  K.kutu(KOYU, 2.45, 0.16, 0.12, 0, 0.98, z1 + 0.04); stoplar(K, z1 + 0.11, 0.75, 1.15, 0.92, 1.05); K.kutu2(I(0xffb020), 0.03, 0.06, 0.14, 1.28, 1.36, z0 + L * 0.5);
  K.kutu(SIYAH, 0.26, 0.18, boy * 0.5, 0, 1, -boy * 0.75); K.halka(KROM, 0.14, 0.04, 0, 1, -boy, Math.PI / 2);
  const d = tir ? [0, 1.3] : [0]; arkaCamurluk(K, d);
  K.bitir(g); tekerler(g, 1.17, d, 'cift'); return g;
}

// ===== polis, zırhlı, karavan =====
function polisEki(g){ // döner oyunundaki sedanın üstüne
  const K = yapici();
  K.kutu(P(BEYAZ), 1.9, 0.42, 1.8, 0, 0.6, 0.07); K.kutu(P(0x2563eb), 1.915, 0.08, 1.8, 0, 0.66, 0.07, 0, 0, 0, 0);
  tepeLambasi(K, 1.5, 0.1, 1.2); K.boru(SIYAH, [0.45, 1.3, 1.1], [0.45, 2.1, 1.35], 0.012, 4);
  for(const y of [0.42, 0.62]) K.boru(SIYAH, [-0.55, y, -2.42], [0.55, y, -2.42], 0.03, 6); iki(s => K.boru(SIYAH, [s * 0.45, 0.32, -2.42], [s * 0.45, 0.74, -2.38], 0.035, 6));
  return K.bitir(g);
}
function zirhli(renk){
  const g = new THREE.Group(), K = yapici(), b = P(renk), x = 1.19;
  K.kasa(b, {alt: 0.5, aks: [-2.1, 1.6], R: 0.7, kose: 0.12, ust: [[-3.3, 1.42], [-3.24, 1.52], [-2.5, 1.66], [-2.1, 2.42], [-1.9, 2.52], [-1.86, 2.78], [2.5, 2.8], [2.56, 2.74]], gen: [[-3.3, 0.98], [-3.05, 1.12], [-2.4, 1.18], [2.56, 1.18]]});
  K.on(SIYAH, -2.52, -0.98, 0.98, 1.72, 2.34, 0.06, -1, 0.35); K.on2(CAM, -2.525, 0.05, 0.92, 1.76, 2.3, 0.05); 
  for(const s of [-0.92, 0.05]) K.on(CAM, -2.535, s, s + 0.87, 1.77, 2.29, 0.05, -1, 0.33);
  K.yan(SIYAH, x + 0.003, [[-2.3, 1.74], [-1.35, 1.74], [-1.35, 2.3], [-2.02, 2.3]]); K.yan(CAM, x + 0.01, [[-2.2, 1.79], [-1.4, 1.79], [-1.4, 2.25], [-1.98, 2.25]]);
  for(const z of [-0.4, 0.7, 1.8]){ K.pencere(SIYAH, x + 0.005, z - 0.3, z + 0.3, 2.1, 2.36, 0.04); K.pencere(CAM, x + 0.012, z - 0.24, z + 0.24, 2.16, 2.3, 0.03); K.sil(SIYAH, 0.06, 0.06, 0.04, x, 1.98, z, 'x', 8); K.sil(SIYAH, 0.06, 0.06, 0.04, -x, 1.98, z, 'x', 8); }
  K.yan(P(0xfbbf24), x + 0.006, [[-1.2, 1.36], [2.5, 1.36], [2.5, 1.56], [-1.2, 1.56]]); kapi(K, x + 0.004, -2.34, -1.28, 0.9, 2.42, 1.62); kapi(K, x + 0.004, -0.9, 0.08, 0.9, 2.6, 1.72);
  iki(s => { const k = l => l.map(q => [s * (x + 0.02), 1.46 + q[1] * 0.3, 0.7 + q[0] * 0.3]); K.cokgen(P(0xfbbf24), k([[0, 1.1], [0.85, 0.75], [0.8, -0.2], [0, -1.1], [-0.8, -0.2], [-0.85, 0.75]]), [s, 0, 0]); K.cokgen(b, k([[0, 0.7], [0.45, 0], [0, -0.65], [-0.45, 0]]).map(q => [q[0] + s * 0.01, q[1], q[2]]), [s, 0, 0]); }); // kalkan
  for(let z = -1.6; z < 2.5; z += 0.34) for(const y of [0.98, 2.62]) K.kutu2(0x4b5563, 0.03, 0.045, 0.045, x, y, z);                       // perçinler
  izgara(K, -3.3, 0.55, 0.88, 1.32, 6, 0x6b7280); farlar(K, -3.28, 0.62, 0.94, 0.98, 1.2); K.kutu(0x3b4048, 2.4, 0.34, 0.3, 0, 0.66, -3.38); K.kutu2(0x3b4048, 0.12, 0.7, 0.12, 0.42, 0.9, -3.5);
  tepeLambasi(K, 2.84, -1.4, 1.5); K.sil(GRI, 0.28, 0.32, 0.14, 0, 2.9, 0.8); K.kutu(0x374151, 1.7, 1.75, 0.08, 0, 1.68, 2.58); for(const q of [-0.03, 0.03]) K.kutu(SIYAH, 0.02, 1.7, 0.02, q, 1.68, 2.63);
  K.halka(KROM, 0.16, 0.03, 0.35, 1.7, 2.66); K.on2(CAM, 2.625, 0.2, 0.7, 2.1, 2.36, 0.04, 1); K.kutu(0x3b4048, 2.3, 0.2, 0.24, 0, 0.62, 2.66); stoplar(K, 2.58, 0.92, 1.1, 1.0, 1.5); aynalar(K, x, 1.95, -2.2, 0.42);
  K.bitir(g); tekerler(g, 1.06, [-2.1, 1.6]); return g;
}
function karavan(renk){
  const g = new THREE.Group(), K = yapici(), b = P(renk), kir = P(0xc62f2a), celik = 0xc6ccd3;
  // kabin
  K.kasa(b, {alt: 0.55, aks: [-3.2], R: 0.7, kose: 0.16, ust: [[-4.3, 1.42], [-4.24, 1.52], [-3.95, 1.66], [-3.4, 2.62], [-3.15, 2.74], [-2.5, 2.76]], gen: [[-4.3, 0.95], [-4.05, 1.12], [-3.6, 1.18], [-2.5, 1.2]]});
  K.on(SIYAH, -3.94, -1.0, 1.0, 1.7, 2.56, 0.08, -1, 0.5); K.on(CAM, -3.955, -0.95, 0.95, 1.74, 2.52, 0.08, -1, 0.47);
  K.yan(SIYAH, 1.205, [[-3.72, 1.7], [-2.75, 1.7], [-2.75, 2.46], [-3.28, 2.46]]); K.yan(CAM, 1.213, [[-3.62, 1.75], [-2.8, 1.75], [-2.8, 2.41], [-3.25, 2.41]]); kapi(K, 1.205, -3.78, -2.68, 0.95, 2.6, 1.55);
  izgara(K, -4.3, 0.5, 0.95, 1.3, 4); amblem(K, -4.34, 1.12, 0.1); farlar(K, -4.28, 0.56, 0.9, 1.02, 1.26); K.kutu(BEYAZ, 2.2, 0.26, 0.24, 0, 0.7, -4.32); aynalar(K, 1.2, 1.95, -3.5, 0.42);
  // mutfak kasası: sol yanı açık
  K.kutu(KOYU, 2.36, 0.2, 5.2, 0, 0.86, 0.1); K.kutu(0xe9e4da, 2.4, 0.08, 5.1, 0, 0.99, 0.1, 0, 0, 0, 0);
  K.kutu(b, 0.1, 2.7, 5.2, 1.18, 2.2, 0.1); K.kutu(b, 2.44, 2.7, 0.1, 0, 2.2, -2.46); K.kutu(b, 2.44, 2.7, 0.1, 0, 2.2, 2.66);
  K.kutu(b, 0.1, 1.05, 5.2, -1.18, 1.38, 0.1); K.kutu(b, 0.1, 0.5, 5.2, -1.18, 3.3, 0.1); for(const z of [-2.2, 2.42]) K.kutu(b, 0.1, 1.3, 0.56, -1.18, 2.45, z);
  K.or(P(BEYAZ), [-2.62, -2.5, 2.7, 2.82].map((z, i) => { const p = i % 3 ? 0 : 0.08; return [[-1.3 + p, 3.5, z], [-1.3 + p, 3.62, z], [-0.95, 3.78 - p, z], [0.95, 3.78 - p, z], [1.3 - p, 3.62, z], [1.3 - p, 3.5, z]]; }));
  K.yan(kir, 1.235, [[-2.5, 1.1], [2.7, 1.1], [2.7, 1.3], [-2.5, 1.3]]); K.yan(P(0xf5b82e), 1.236, [[-2.5, 1.34], [2.7, 1.34], [2.7, 1.4], [-2.5, 1.4]]);
  // çizgili tente
  for(let i = 0; i < 12; i++){ const z = -1.92 + i * 0.34, r = i % 2 ? BEYAZ : 0xd2322d; K.cokgen(r, [[-1.22, 3.06, z], [-1.22, 3.06, z + 0.34], [-2.1, 2.72, z + 0.34], [-2.1, 2.72, z]], [-0.3, 1, 0]); K.cokgen(r, [[-2.1, 2.72, z], [-2.1, 2.72, z + 0.34], [-2.11, 2.54, z + 0.25], [-2.11, 2.54, z + 0.09]], [-1, 0, 0]); }
  for(const z of [-1.9, 2.14]) K.boru(KROM, [-1.22, 2.2, z], [-2.08, 2.72, z], 0.02, 5);
  // tezgâh, ocak, döner
  K.kutu(celik, 0.75, 0.07, 4.1, -1.35, 1.94, 0.1); K.kutu(celik, 0.6, 0.95, 4.6, 0.82, 1.5, 0.1); K.kutu(0x9aa2ac, 0.08, 1.5, 1, 0.98, 2.7, 1.3); for(let i = 0; i < 4; i++) K.kutu(I(0xff7a2a), 0.03, 0.12, 0.8, 0.93, 2.2 + i * 0.3, 1.3);
  for(let i = 0; i < 9; i++){ const r = 0.2 + 0.2 * Math.sin((i + 1.6) / 9 * 2.2); K.sil(i % 2 ? 0x8a4a22 : 0xa65d2c, r + 0.02, r, 0.14, 0.45, 2.02 + i * 0.13, 1.3, 'y', 12); } K.boru(KROM, [0.45, 1.95, 1.3], [0.45, 3.4, 1.3], 0.025, 6); K.kure(0xd23b2c, 0.12, 0.1, 0.12, 0.45, 3.24, 1.3, 8, 6);
  for(const y of [2.55, 2.95]) K.kutu(celik, 0.3, 0.04, 2.6, 1, y, -0.9); const R_ = [0xf4d03f, 0xe67e22, 0x27ae60, 0xc0392b, 0xfafafa];
  for(let i = 0; i < 8; i++){ K.sil(R_[i % 5], 0.07, 0.08, 0.2, 1, 2.68, -2 + i * 0.3, 'y', 8); K.sil(R_[(i + 2) % 5], 0.08, 0.08, 0.16, 1, 3.06, -1.95 + i * 0.3, 'y', 8); }
  for(const z of [-1.4, -1.25]) { K.sil(z < -1.3 ? 0xd62828 : 0xf4c20d, 0.05, 0.06, 0.2, -1.45, 2.07, z, 'y', 8); K.sil(z < -1.3 ? 0xd62828 : 0xf4c20d, 0.01, 0.04, 0.08, -1.45, 2.21, z, 'y', 8); }
  for(let i = 0; i < 9; i++) K.kure(I(0xffd98a), 0.05, 0.06, 0.05, -1.3, 3.02 - Math.abs(Math.sin(i * 1.57)) * 0.06, -1.8 + i * 0.47, 6, 5);  // ampul dizisi
  K.kutu(P(0xa3311f), 0.95, 2, 0.05, 0.2, 2, 2.73); K.on(CAM, 2.765, -0.1, 0.5, 2.3, 2.8, 0.06, 1); K.kutu(KROM, 0.05, 0.2, 0.05, -0.15, 1.95, 2.79); stoplar(K, 2.72, 0.95, 1.15, 1.1, 1.5); K.kutu(BEYAZ, 2.3, 0.2, 0.2, 0, 0.7, 2.75); K.kutu(KOYU, 1, 0.06, 0.4, 0.2, 0.5, 2.9);
  K.sil(celik, 0.2, 0.2, 0.3, 0.6, 3.9, 1.3); K.sil(celik, 0.3, 0.3, 0.06, 0.6, 4.08, 1.3); K.kutu(celik, 0.7, 0.24, 0.7, 0.3, 3.88, -1.2);
  K.kutu(kir, 0.14, 0.8, 3, -1.12, 4.12, 0.1); for(const z of [-1.1, 1.3]) K.boru(KROM, [-1.05, 3.7, z], [-1.05, 3.8, z], 0.03, 5);
  K.bitir(g); tekerler(g, 1.08, [-3.2, 1.5]);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
  const c = cv.getContext('2d'); c.fillStyle = '#b71c1c'; c.fillRect(0, 0, 256, 64); c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.strokeRect(4, 4, 248, 56); c.fillStyle = '#fff'; c.font = 'bold 42px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DÖNER', 128, 34);
  const t = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.72), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(cv)})); t.position.set(-1.2, 4.12, 0.1); t.rotation.y = -Math.PI / 2; g.add(t);
  return g;
}

// ===== ambulans, itfaiye, formula, otobüs =====
function ambulans(renk){
  const g = new THREE.Group(), K = yapici(), b = P(renk), x = 1.165, kir = P(0xdc2626);
  K.kasa(b, {alt: 0.45, aks: [-1.7, 1.6], R: 0.68, kose: 0.18, ust: [[-2.72, 1.22], [-2.66, 1.32], [-2.15, 1.52], [-1.45, 2.42], [-1.2, 2.62], [-0.7, 2.86], [2.35, 2.92], [2.5, 2.82]], gen: [[-2.72, 0.82], [-2.55, 0.98], [-2.1, 1.1], [-1.4, 1.15], [2.5, 1.15]]});
  K.on(SIYAH, -2.19, -0.97, 0.97, 1.58, 2.36, 0.08, -1, 0.62); K.on(CAM, -2.205, -0.92, 0.92, 1.62, 2.33, 0.08, -1, 0.59);
  K.yan(SIYAH, x - 0.004, [[-1.85, 1.6], [-0.75, 1.6], [-0.75, 2.24], [-1.4, 2.24]]); K.yan(CAM, x + 0.004, [[-1.75, 1.65], [-0.8, 1.65], [-0.8, 2.2], [-1.37, 2.2]]);
  K.pencere(SIYAH, x, 1.1, 2.2, 1.75, 2.3); K.pencere(0xdfe7ee, x + 0.01, 1.15, 2.15, 1.8, 2.25); kapi(K, x, -1.95, -0.66, 0.75, 2.4, 1.48); kapi(K, x, -0.5, 0.6, 0.7, 2.6, 1.48);
  K.yan(kir, x + 0.006, [[-1.0, 1.1], [2.45, 1.1], [2.45, 1.32], [-1.0, 1.32]]); K.yan(P(0xf59e0b), x + 0.007, [[-1.0, 1.0], [2.45, 1.0], [2.45, 1.07], [-1.0, 1.07]]);
  const yildiz = (n, cx, cy, cz, R, r) => { for(let i = 0; i < 3; i++){ const t = i * Math.PI / 3, dx = Math.sin(t), dy = Math.cos(t), w = R * 0.28; K.cokgen(P(0x1d4ed8), [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => { const u = a * w * dy + c * R * dx, v = -a * w * dx + c * R * dy; return n === 'y' ? [cx, cy + v, cz + u] : [cx + u, cy + v, cz]; }), n === 'y' ? [cx, 0, 0] : [0, 0, r]); } };
  for(const s of [-1, 1]) yildiz('y', s * (x + 0.012), 2.05, 0.2, 0.32); yildiz('z', 0, 1.36 + 0.75, 2.53, 0.26, 1);
  izgara(K, -2.72, 0.42, 0.86, 1.14, 4); amblem(K, -2.77, 1, 0.09); farlar(K, -2.64, 0.5, 0.86, 0.92, 1.14); K.kutu(KOYU, 2, 0.3, 0.26, 0, 0.62, -2.68); K.kutu(BEYAZ, 0.5, 0.12, 0.02, 0, 0.62, -2.82);
  tepeLambasi(K, 2.72, -0.95, 1.7); K.kutu2(I(0x2f7bff), 0.3, 0.12, 0.14, 0.8, 2.96, 2.3); aynalar(K, x, 1.8, -1.72, 0.4);
  for(const q of [-0.008, 0.008]) K.kutu(SIYAH, 0.014, 2.0, 0.02, q, 1.7, 2.51); K.on2(SIYAH, 2.515, 0.12, 0.9, 1.72, 2.4, 0.06, 1); K.on2(CAM, 2.522, 0.16, 0.86, 1.76, 2.36, 0.05, 1); K.on2(kir, 2.515, 0.03, 1.05, 1.1, 1.32, 0.02, 1); stoplar(K, 2.5, 0.92, 1.08, 1.4, 1.68); K.kutu(KOYU, 2.1, 0.2, 0.26, 0, 0.55, 2.56);
  K.bitir(g); tekerler(g, 1.0, [-1.7, 1.6]); return g;
}
function itfaiye(renk){
  const g = new THREE.Group(), K = yapici(), b = P(renk), x = 1.255;
  kamyonKabini(K, b, -3.2, -0.95, 2.95, [-2.2]);
  sase(K, -1, 3.2);
  K.kasa(b, {alt: 0.75, aks: [1.1, 2.4], R: 0.66, kose: 0.08, bombe: 0, ust: [[-0.9, 2.62], [3.25, 2.62]], gen: [[-0.9, 1.25], [3.25, 1.25]]});
  for(const [a, c, y] of [[-0.8, 0.3, 0.95], [0.42, 1.72, 1.42], [1.84, 3.1, 1.42]]){ K.pencere(SIYAH, x + 0.003, a, c, y, 2.42, 0.03); for(let i = 0, n = Math.round((2.38 - y) / 0.115); i < n; i++) K.kutu2(i % 2 ? 0xb9c0c9 : 0xd3d8de, 0.03, 0.1, c - a - 0.08, x, y + 0.08 + i * 0.115, (a + c) / 2, 0, 0, 0, 0); K.kutu2(SIYAH, 0.05, 0.05, 0.3, x + 0.015, y + 0.1, (a + c) / 2); } // kepenkler
  K.yan(P(0xfde047), x + 0.012, [[-3, 1.26], [-0.98, 1.26], [-0.98, 1.38], [-2.98, 1.38]]); K.yan(P(0xfde047), x + 0.012, [[-0.88, 2.46], [3.22, 2.46], [3.22, 2.57], [-0.88, 2.57]]);
  // merdiven
  K.sil(0x9aa2ac, 0.55, 0.6, 0.2, 0, 2.74, 2.4); K.kutu(0x6b7280, 0.7, 0.35, 0.6, 0, 2.98, 2.4);
  iki(s => { K.kutu(0xdfe3e8, 0.07, 0.09, 5.7, s * 0.42, 3.24, 0.1); K.kutu(0xdfe3e8, 0.05, 0.05, 5.7, s * 0.42, 3.5, 0.1); for(let i = 0; i < 12; i++) K.boru(0xc4cad1, [s * 0.42, 3.26, -2.7 + i * 0.47], [s * 0.42, 3.5, -2.47 + i * 0.47], 0.016, 4); });
  for(let i = 0; i < 15; i++) K.boru(0xc4cad1, [-0.42, 3.25, -2.65 + i * 0.4], [0.42, 3.25, -2.65 + i * 0.4], 0.022, 5); K.kutu(0xdfe3e8, 1.1, 0.55, 0.5, 0, 3.4, -2.95); K.kutu(SIYAH, 0.94, 0.5, 0.4, 0, 3.45, -2.95);
  tepeLambasi(K, 2.99, -2.05, 1.9); K.kutu(KROM, 2.5, 0.16, 0.14, 0, 0.98, -3.36); K.sil(0xb91c1c, 0.3, 0.3, 0.5, 0, 1.6, 3.3, 'x'); K.halka(0xe5d5a0, 0.24, 0.06, 0, 1.6, 3.34, 0, Math.PI / 2); for(const v of [-0.7, 0.7]) K.sil(KROM, 0.09, 0.09, 0.14, v, 1.25, 3.3, 'z', 8);
  stoplar(K, 3.25, 0.85, 1.15, 0.95, 1.4); K.kutu(KOYU, 2.4, 0.18, 0.3, 0, 0.7, 3.3);
  K.bitir(g); tekerler(g, 1.17, [-2.2]); tekerler(g, 1.14, [1.1, 2.4], 'cift'); return g;
}
function formula(renk){
  const g = new THREE.Group(), K = yapici(), b = P(renk), ak = P(BEYAZ), kar = 0x1b1e23;
  K.tup((j, i) => j < 1 ? ak : i > 8 && i < 9 ? ak : b, [[-3.05, 0.09, 0.05, 0.42, 3], [-2.8, 0.15, 0.09, 0.45, 3], [-2.1, 0.22, 0.15, 0.55, 3], [-1.4, 0.3, 0.22, 0.62, 3], [-0.7, 0.4, 0.29, 0.66, 3.4], [-0.1, 0.44, 0.31, 0.66, 3.4], [0.6, 0.42, 0.36, 0.7, 3], [1.4, 0.28, 0.3, 0.66, 2.6], [2.1, 0.13, 0.16, 0.6, 2.4]]);
  iki(s => K.tup((j, i) => j === 0 ? SIYAH : b, [[-0.28, 0.24, 0.17, 0.62, 4, s * 0.68], [-0.22, 0.27, 0.2, 0.62, 4, s * 0.68], [0.4, 0.28, 0.2, 0.6, 3.4, s * 0.66], [1.1, 0.2, 0.15, 0.55, 3, s * 0.5], [1.75, 0.06, 0.08, 0.5, 3, s * 0.3]]));
  K.tup((j, i) => j === 0 ? SIYAH : b, [[0.36, 0.13, 0.13, 1.2, 2.4], [0.42, 0.16, 0.16, 1.2, 2.4], [0.9, 0.12, 0.24, 1.06, 2.2], [1.6, 0.05, 0.22, 0.88, 2], [2.05, 0.02, 0.1, 0.76, 2]]); K.kuyruk(b, [[0.9, 0.85, 1.2, 0.05], [1.32, 1.15, 0.8, 0.03]]);
  K.kutu(kar, 1.75, 0.05, 3.3, 0, 0.27, 0.35); K.kutu(0xc9a227, 0.5, 0.03, 0.6, 0, 0.24, -1.2);
  // kokpit, pilot, halo
  K.tup(SIYAH, [[-0.62, 0.2, 0.03, 0.95, 3], [-0.4, 0.27, 0.05, 0.96, 3], [0.2, 0.27, 0.05, 0.98, 3], [0.34, 0.2, 0.04, 1, 3]]); K.kure(P(0xfacc15), 0.16, 0.17, 0.19, 0, 1.14, 0.08); K.kure(CAM, 0.145, 0.06, 0.1, 0, 1.15, -0.05, 10, 6); K.kutu(P(renk), 0.05, 0.03, 0.3, 0, 1.31, 0.08);
  K.hat(kar, [[0, 0.93, -0.72], [0, 1.18, -0.52]], 0.035, 6); iki(s => K.hat(kar, [[0, 1.18, -0.52], [s * 0.2, 1.26, -0.32], [s * 0.27, 1.27, 0.0], [s * 0.26, 1.16, 0.34]], 0.035, 6));
  // ön ve arka kanat
  K.kanat(kar, [[0, 0.28, -3.2, 0.42, 0.05], [0.7, 0.26, -3.05, 0.42, 0.05], [1.08, 0.3, -2.95, 0.36, 0.05]]); K.kanat(ak, [[0.2, 0.38, -2.86, 0.2, 0.03], [1.08, 0.42, -2.72, 0.18, 0.03]]); K.kanat(b, [[0.24, 0.46, -2.72, 0.16, 0.03], [1.08, 0.5, -2.6, 0.14, 0.03]]);
  K.kutu2(b, 0.03, 0.3, 0.6, 1.09, 0.38, -2.8); K.kanat(kar, [[0, 1.22, 1.95, 0.42, 0.06], [0.78, 1.22, 1.95, 0.42, 0.06]]); K.kanat(b, [[0, 1.38, 2.2, 0.24, 0.05], [0.78, 1.38, 2.2, 0.24, 0.05]]);
  K.kutu2(b, 0.03, 0.72, 0.7, 0.8, 1.12, 2.16); K.kutu2(kar, 0.03, 0.55, 0.16, 0.16, 0.95, 2.05); K.kutu(STOP, 0.12, 0.14, 0.04, 0, 0.62, 2.28); for(let i = -3; i <= 3; i++) K.kutu(kar, 0.02, 0.2, 0.5, i * 0.13, 0.32, 2.05, -0.3);
  // salıncaklar, aynalar
  for(const [z, h] of [[-1.7, 0.62], [1.5, 0.58]]) iki(s => { K.boru(kar, [s * 0.2, h - 0.12, z - 0.25], [s * 0.95, 0.46, z], 0.02, 5); K.boru(kar, [s * 0.2, h - 0.12, z + 0.25], [s * 0.95, 0.46, z], 0.02, 5); K.boru(kar, [s * 0.2, h + 0.12, z - 0.2], [s * 0.95, 0.68, z], 0.02, 5); K.boru(kar, [s * 0.2, h + 0.12, z + 0.2], [s * 0.95, 0.68, z], 0.02, 5); });
  iki(s => { K.boru(kar, [s * 0.36, 0.9, -0.45], [s * 0.56, 1.02, -0.5], 0.012, 4); K.kutu(b, 0.2, 0.09, 0.07, s * 0.62, 1.03, -0.5); });
  K.bitir(g); tekerler(g, 1.05, [-1.7, 1.5], 'yaris'); return g;
}
function otobus(renk){
  const g = new THREE.Group(), K = yapici(), b = P(renk), x = 1.31;
  K.kasa(b, {alt: 0.42, aks: [-1.75, 2.4], R: 0.68, kose: 0.24, bombe: 0.05, ust: [[-4.12, 1.2], [-4.1, 1.3], [-3.92, 3.1], [-3.7, 3.36], [-3.3, 3.42], [3.9, 3.42], [4.06, 3.25]], gen: [[-4.12, 1.12], [-3.95, 1.25], [-3.7, 1.3], [3.8, 1.3], [4.06, 1.22]]});
  K.on(SIYAH, -4.13, -1.14, 1.14, 1.32, 3.02, 0.14, -1, 0.17); K.on(CAM, -4.143, -1.1, 1.1, 1.36, 2.98, 0.13, -1, 0.162); K.kutu(SIYAH, 1.6, 0.3, 0.06, 0, 3.16, -3.96, 0.2); for(let i = 0; i < 9; i++) K.kutu(I(0xffa01c), i % 3 === 1 ? 0.05 : 0.1, i % 2 ? 0.16 : 0.1, 0.03, -0.55 + i * 0.137, 3.16, -4.0, 0.2);
  iki(s => K.boru(SIYAH, [s * 0.2, 1.36, -4.17], [s * 0.75, 2.05, -4.1], 0.014, 4));
  K.pencere(SIYAH, x, -3.55, 3.75, 1.72, 2.92, 0.12); for(let i = 0; i < 5; i++){ const z = -2.72 + i * 1.29; K.pencere(CAM, x + 0.012, z, z + 1.21, 1.79, 2.85, 0.08); K.kutu2(0x3b4048, 0.02, 0.025, 1.21, x + 0.014, 2.52, z + 0.605); } K.pencere(CAM, x + 0.012, -3.48, -2.8, 1.79, 2.85, 0.08);
  for(const z of [-3.42, 0.0]){ // kapı boşluğu: karanlık iç, basamaklar, sarı tutunma demirleri
    K.cokgen(0x15181d, [[x + 0.024, 0.55, z], [x + 0.024, 0.55, z + 0.86], [x + 0.024, 2.9, z + 0.86], [x + 0.024, 2.9, z]], [1, 0, 0]);
    for(const [y, r] of [[0.62, 0x9aa3ad], [0.9, 0x6b7280], [1.18, 0x4b5563]]) K.kutu(r, 0.02, 0.09, 0.82, x + 0.022, y, z + 0.43, 0, 0, 0, 0);
    K.kutu(0x2563eb, 0.02, 0.62, 0.36, x + 0.02, 1.75, z + 0.52, 0, 0, 0, 0); // içerideki koltuk
    for(const d of [0.06, 0.8]) K.kutu(0xfacc15, 0.03, 2, 0.035, x + 0.018, 1.75, z + d, 0, 0, 0, 0);
    for(const d of [0, 0.44]){ // kanatlar ayrı parça: yana kayarak açılır
      const C = yapici(), kn = new THREE.Group(), h = 0.21; kn.name = 'kanat'; kn.userData.x = x + 0.055; kn.userData.z = z + d + h; kn.userData.yon = d ? 1 : -1;
      C.kutu(SIYAH, 0.03, 2.35, 0.42, 0, 1.725, 0, 0, 0, 0, 0); C.kutu(CAM, 0.036, 2.1, 0.32, 0, 1.74, 0, 0, 0, 0, 0); C.kutu(KROM, 0.05, 0.5, 0.025, 0.02, 1.5, d ? -0.15 : 0.15, 0, 0, 0, 0);
      C.bitir(kn); kn.position.set(x + 0.055, 0, kn.userData.z); g.add(kn);
    }
  }
  K.yan(P(BEYAZ), x + 0.004, [[-1.8, 1.2], [1.6, 1.2], [1.95, 1.62], [-1.8, 1.62]]); K.yan(P(0x1f2937), x + 0.003, [[-1.8, 1.08], [1.55, 1.08], [1.62, 1.16], [-1.8, 1.16]]); for(const z of [-0.95, 0.94]) kapi(K, x + 0.004, z, z + 0.72, 0.5, 1.05, 0.95);
  K.on(SIYAH, -4.14, -0.6, 0.6, 0.72, 1.0, 0.05); amblem(K, -4.17, 1.12, 0.1); farlar(K, -4.1, 0.66, 1.06, 0.74, 1.0); K.kutu(KOYU, 2.4, 0.26, 0.24, 0, 0.52, -4.08);
  iki(s => { K.hat(SIYAH, [[s * 1.15, 3.1, -3.95], [s * 1.42, 3.05, -4.3], [s * 1.44, 2.75, -4.36]], 0.035, 5); K.kutu(SIYAH, 0.2, 0.55, 0.12, s * 1.44, 2.5, -4.36); });
  K.kutu(P(BEYAZ), 1.7, 0.24, 2.2, 0, 3.56, 1.2); for(const z of [0.7, 1.7]) K.sil(KOYU, 0.36, 0.36, 0.06, 0, 3.69, z); K.kutu(P(BEYAZ), 1.3, 0.16, 1, 0, 3.53, -1.8); 
  K.on(SIYAH, 4.08, -1.0, 1.0, 2.1, 2.95, 0.1, 1, -0.0); K.on(CAM, 4.09, -0.95, 0.95, 2.15, 2.9, 0.1, 1); K.on(KOYU, 4.075, -0.8, 0.8, 0.8, 1.5, 0.06, 1); for(let i = 0; i < 6; i++) K.kutu(SIYAH, 1.5, 0.03, 0.03, 0, 0.88 + i * 0.11, 4.09); stoplar(K, 4.06, 0.9, 1.14, 1.0, 1.7); K.kutu(KOYU, 2.4, 0.22, 0.2, 0, 0.52, 4.06);
  K.bitir(g); tekerler(g, 1.14, [-1.75]); tekerler(g, 1.1, [2.4], 'cift'); return g;
}

// ===== arazi jipi =====
function jip(boyaM){
  const g = new THREE.Group(), K = yapici(), b = BOYA, x = 0.93;
  K.kutu2(SIYAH, 0.14, 0.2, 4.3, 0.42, 0.68, 0, 0, 0, 0, 0); for(const z of [-1.38, 1.38]) K.boru(KOYU, [-0.9, 0.56, z], [0.9, 0.56, z], 0.07, 6); K.kure(KOYU, 0.17, 0.17, 0.17, 0.1, 0.56, -1.38); K.kure(KOYU, 0.17, 0.17, 0.17, 0.1, 0.56, 1.38);
  K.kasa(b, {alt: 0.74, aks: [-1.38, 1.38], R: 0.66, kose: 0.1, bombe: 0.03, ust: [[-2.02, 1.3], [-1.96, 1.38], [-0.78, 1.46], [-0.7, 1.46], [2.1, 1.46], [2.16, 1.42]], gen: [[-2.02, 0.8], [-1.9, 0.9], [-0.7, x], [2.16, x]]});
  // geniş çamurluklar
  iki(s => { for(const a of [-1.38, 1.38]) for(let k = 0; k < 6; k++){ const N = q => { const t = (0.35 + q * (Math.PI - 0.7) / 6); return [0.56 + 0.72 * Math.sin(t), a - 0.72 * Math.cos(t)]; }, A = N(k), C = N(k + 1); K.or(0x202327, [[s * 0.86], [s * 1.24]].map(([q]) => [[q, A[0], A[1]], [q, C[0], C[1]], [q, C[0] + 0.06, C[1]], [q, A[0] + 0.06, A[1]]])); } });
  // cam çerçevesi, direkler, tavan
  const kos = [[-0.72, 1.46, 0.84], [-0.42, 2.06, 0.78]];
  iki(s => { K.boru(b, [s * 0.86, 1.44, -0.72], [s * 0.8, 2.06, -0.42], 0.05, 6); K.boru(b, [s * 0.88, 1.44, 0.42], [s * 0.82, 2.06, 0.42], 0.05, 6); K.boru(b, [s * 0.88, 1.44, 2.06], [s * 0.82, 2.06, 1.95], 0.05, 6);
    K.cokgen(CAM, [[s * 0.88, 1.47, -0.62], [s * 0.88, 1.47, 0.4], [s * 0.82, 2.04, 0.4], [s * 0.82, 2.04, -0.36]], [s, 0, 0]); K.cokgen(CAM, [[s * 0.88, 1.47, 0.46], [s * 0.88, 1.47, 2.02], [s * 0.82, 2.04, 1.92], [s * 0.82, 2.04, 0.46]], [s, 0, 0]); });
  K.cokgen(CAM, [[-0.84, 1.47, -0.73], [0.84, 1.47, -0.73], [0.78, 2.05, -0.44], [-0.78, 2.05, -0.44]], [0, 0, -1]); K.cokgen(CAM, [[-0.84, 1.47, 2.08], [0.84, 1.47, 2.08], [0.78, 2.04, 1.97], [-0.78, 2.04, 1.97]], [0, 0, 1]);
  K.boru(b, [-0.86, 1.46, -0.74], [0.86, 1.46, -0.74], 0.04, 6);
  K.or(P(0xece7d8), [[-0.6, 0.04], [-0.5, 0], [1.98, 0], [2.08, 0.04]].map(([z, p]) => [[-0.88 + p, 2.04, z], [-0.88 + p, 2.1, z], [-0.74, 2.17 - p, z], [0, 2.19 - p, z], [0.74, 2.17 - p, z], [0.88 - p, 2.1, z], [0.88 - p, 2.04, z]]));
  // tavan sepeti ve eşyalar
  for(const y of [2.26, 2.42]) K.hat(SIYAH, [[-0.72, y, 0], [0.72, y, 0], [0.72, y, 1.85], [-0.72, y, 1.85], [-0.72, y, 0]], 0.02, 4); for(let i = 0; i < 6; i++) K.boru(SIYAH, [-0.72, 2.26, 0.1 + i * 0.33], [0.72, 2.26, 0.1 + i * 0.33], 0.014, 4); iki(s => { for(const z of [0, 0.62, 1.24, 1.85]) K.boru(SIYAH, [s * 0.72, 2.14, z], [s * 0.72, 2.42, z], 0.018, 4); });
  K.kutu(0x8b6a3f, 0.62, 0.3, 0.8, -0.3, 2.43, 1.3); K.kutu(0x5c4427, 0.64, 0.05, 0.1, -0.3, 2.43, 1.1); K.sil(0x4d6b3a, 0.15, 0.15, 1.1, 0.42, 2.42, 1.1, 'z', 10); K.kutu(0xb91c1c, 0.4, 0.3, 0.18, -0.35, 2.43, 0.45);
  K.kutu(SIYAH, 1.2, 0.13, 0.1, 0, 2.27, -0.52); for(let i = 0; i < 6; i++) K.kutu(I(0xfff4cf), 0.15, 0.08, 0.02, -0.45 + i * 0.18, 2.27, -0.58);
  // ön: ızgara, yuvarlak farlar, vinçli tampon
  K.on(SIYAH, -2.035, -0.42, 0.42, 0.92, 1.3, 0.05); for(let i = 0; i < 7; i++) K.kutu(b, 0.05, 0.36, 0.04, -0.36 + i * 0.12, 1.11, -2.05, 0, 0, 0, 0);
  iki(s => { K.sil(SIYAH, 0.17, 0.17, 0.08, s * 0.61, 1.12, -2.02, 'z'); K.sil(KROM, 0.15, 0.15, 0.08, s * 0.61, 1.12, -2.04, 'z'); K.sil(FAR, 0.12, 0.12, 0.08, s * 0.61, 1.12, -2.06, 'z'); K.kutu(SINYAL, 0.12, 0.07, 0.05, s * 0.8, 1.36, -1.96); });
  K.kutu(SIYAH, 1.9, 0.22, 0.26, 0, 0.78, -2.2); K.sil(0x9ca3af, 0.09, 0.09, 0.42, 0, 0.93, -2.24, 'x'); K.kutu2(SIYAH, 0.08, 0.2, 0.18, 0.26, 0.93, -2.24); K.boru(0xd6d3c4, [0, 0.93, -2.33], [0, 0.72, -2.38], 0.03, 5); iki(s => { K.halka(0xdc2626, 0.07, 0.022, s * 0.6, 0.72, -2.36, 0, 0, 4, 8); K.hat(SIYAH, [[s * 0.42, 0.88, -2.24], [s * 0.36, 1.2, -2.2]], 0.035, 6); }); K.boru(SIYAH, [-0.36, 1.2, -2.2], [0.36, 1.2, -2.2], 0.035, 6);
  // kaput: menteşe, mandal, havalık; şnorkel; aynalar; kapılar
  K.kutu(b, 0.6, 0.05, 0.75, 0, 1.45, -1.35); K.kutu2(SIYAH, 0.04, 0.12, 0.06, 0.88, 1.3, -1.55); K.hat(SIYAH, [[0.9, 1.4, -1.0], [0.95, 1.5, -0.8], [0.88, 2.2, -0.45]], 0.045, 6); K.kutu(SIYAH, 0.14, 0.16, 0.14, 0.88, 2.26, -0.45);
  kapi(K, x + 0.005, -0.62, 0.42, 0.82, 1.44, 1.32); kapi(K, x + 0.005, 0.44, 0.8, 0.82, 1.44, 1.32); K.kutu2(SIYAH, 0.16, 0.07, 1.3, x + 0.04, 0.7, 0);
  iki(s => { K.boru(SIYAH, [s * 0.9, 1.5, -0.6], [s * 1.08, 1.6, -0.64], 0.016, 4); K.kutu(SIYAH, 0.18, 0.2, 0.07, s * 1.13, 1.66, -0.64); });
  // arka: stepne, bidon, stop
  stoplar(K, 2.16, 0.66, 0.84, 1.05, 1.34); K.kutu(SIYAH, 1.9, 0.18, 0.22, 0, 0.76, 2.26); K.kutu(0x3f5f35, 0.36, 0.46, 0.17, -0.58, 1.1, 2.32); K.hat(0x2f4a28, [[-0.72, 0.9, 2.42], [-0.44, 1.3, 2.42]], 0.015, 4);
  K.bitir(g, boyaM);
  const y = new THREE.Mesh(tekerGeo('arazi'), MAT); y.rotation.y = Math.PI / 2; y.scale.set(0.8, 0.82, 0.82); y.position.set(0.18, 1.3, 2.36); g.add(y); // stepne
  tekerler(g, 1.03, [-1.38, 1.38], 'arazi'); return g;
}

// ===== uçaklar =====
const PERVANE_M = new THREE.MeshBasicMaterial({color: 0xdfe6ee, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide});
function pervane(g, y, z, R, burun, pal = 2){
  const pv = new THREE.Group(), K = yapici(); pv.name = 'pervane'; pv.position.set(0, y, z);
  K.tup(P(burun), [[-0.42, 0.02, 0.02, 0], [-0.3, 0.12, 0.12, 0], [-0.1, 0.21, 0.21, 0], [0.08, 0.24, 0.24, 0]]);
  for(let i = 0; i < pal; i++){ const t = i / pal * TAU, v = K.kova.n, b = v.p.length; K.kure(SIYAH, 0.1, R * 0.46, 0.03, 0, R * 0.5, 0, 6, 6); K.kutu(0xfacc15, 0.13, 0.14, 0.05, 0, R * 0.9, 0); K.tasi(v, b, 0, 0, 0, 0, 0, t); }
  K.bitir(pv); pv.add(new THREE.Mesh(new THREE.CircleGeometry(R, 20), PERVANE_M)); g.add(pv);
}
function inis(K, x, z, yb, r = 0.3, cift = false){ // ana dikme ve teker
  const S_ = v => { K.sil(SIYAH, r, r, 0.18, v, r, z, 'x'); K.sil(0xb8bec7, r * 0.45, r * 0.45, 0.2, v, r, z, 'x', 8); };
  if(cift){ S_(x - 0.16); S_(x + 0.16); } else S_(x); K.boru(0xb8bec7, [x, r, z], [x * (x ? 0.8 : 1), yb, z], 0.055, 6);
}
// iniş takımı ayrı gruptur: havada y0 yüksekliğine toplanır
function takimEkle(g, T, y0){ const t = new THREE.Group(); T.bitir(t); t.name = 'takim'; t.userData.y0 = y0; g.add(t); }
const yanSerit = (a, b) => (j, i) => i === 11 || i === 5 ? b : a;
function pervaneliUcak(){
  const g = new THREE.Group(), K = yapici(), ak = P(BEYAZ), kir = P(0xd92727);
  K.tup((j, i) => j === 0 ? kir : i === 11 || i === 5 ? kir : i >= 6 && i <= 10 ? P(0xdfe4ea) : ak, [[-3.85, 0.4, 0.4, 1.55, 2.4], [-3.4, 0.55, 0.52, 1.55, 2.6], [-2.2, 0.68, 0.62, 1.58, 2.8], [-1.2, 0.74, 0.72, 1.6, 3], [0.6, 0.74, 0.74, 1.62, 3], [1.7, 0.5, 0.56, 1.72, 2.6], [3, 0.27, 0.34, 1.85, 2.2], [4.2, 0.1, 0.18, 1.98, 2]]);
  K.tup(CAM, [[-2.05, 0.52, 0.08, 2.12, 3], [-1.35, 0.64, 0.42, 2.26, 3.4], [0.3, 0.66, 0.44, 2.28, 3.4], [1.5, 0.36, 0.2, 2.16, 3]]);
  iki(s => { for(const z of [-1.3, -0.35, 0.55]) K.boru(ak, [s * 0.68, 2.05, z], [s * 0.6, 2.68, z + 0.05], 0.045, 5); K.boru(ak, [s * 0.5, 2.15, -2.0], [s * 0.58, 2.68, -1.32], 0.04, 5); });
  K.kanat((j, i) => i < 0 || j === 2 ? kir : ak, [[0, 2.68, -1.5, 1.75, 0.26], [2.6, 2.7, -1.48, 1.72, 0.25], [5.2, 2.76, -1.3, 1.35, 0.17], [6.1, 2.78, -1.2, 1.2, 0.12]]);
  iki(s => { K.boru(ak, [s * 0.7, 1.2, -0.75], [s * 2.75, 2.68, -0.75], 0.05, 6); K.kutu(SIYAH, 1.7, 0.012, 0.02, s * 4.1, 2.76, -0.12, 0, s * 0.1); K.kutu(I(s > 0 ? 0x22c55e : 0xef4444), 0.08, 0.06, 0.16, s * 6.1, 2.8, -0.8); });
  K.kanat(ak, [[0, 1.95, 3.15, 1.05, 0.12], [1.9, 1.98, 3.4, 0.75, 0.07]]); K.kuyruk((j, i) => j === 1 ? kir : ak, [[1.95, 2.7, 1.5, 0.14], [2.7, 3.2, 1.05, 0.1], [3.45, 3.65, 0.7, 0.06]]);
  K.kutu2(SIYAH, 0.2, 0.18, 0.05, 0.27, 1.62, -3.86); K.sil(SIYAH, 0.04, 0.04, 0.3, 0.3, 1.0, -3.0, 'y', 6);
  kapi(K, 0.752, -1.1, 0.0, 1.2, 2.0, 1.85);
  const T = yapici(); inis(T, 0, -2.9, 1.1, 0.26); iki(s => { inis(T, s * 1.2, -0.2, 1.05, 0.32); T.tup(kir, [[-0.62, 0.05, 0.06, 0.42, 2, s * 1.2], [-0.3, 0.15, 0.2, 0.42, 2.4, s * 1.2], [0.05, 0.14, 0.18, 0.42, 2.4, s * 1.2], [0.5, 0.03, 0.04, 0.44, 2, s * 1.2]]); });
  K.bitir(g); takimEkle(g, T, 1.1); pervane(g, 1.55, -3.95, 1.4, 0xd92727); return g;
}
function ciftKanatli(){
  const g = new THREE.Group(), K = yapici(), sari = P(0xf6bd16), kir = P(0xcf2424), ahsap = 0x9a6b3a;
  K.tup((j, i) => j === 0 ? SIYAH : i === 11 || i === 5 ? P(0x1f2937) : sari, [[-2.15, 0.58, 0.58, 1.55], [-2.05, 0.66, 0.66, 1.55], [-1.3, 0.62, 0.64, 1.56, 2.2], [0, 0.55, 0.62, 1.58, 2.4], [1.2, 0.4, 0.48, 1.62, 2.4], [2.9, 0.12, 0.2, 1.72, 2]]);
  for(let i = 0; i < 9; i++){ const t = i / 9 * TAU, c = Math.cos(t), s = Math.sin(t); K.boru(0x7b828c, [c * 0.14, 1.55 + s * 0.14, -2.22], [c * 0.52, 1.55 + s * 0.52, -2.22], 0.075, 6); K.boru(0x3b4048, [c * 0.3, 1.55 + s * 0.3, -2.3], [c * 0.5, 1.55 + s * 0.5, -2.3], 0.02, 4); } // yıldız motor
  K.kanat((j, i) => j === 2 ? sari : kir, [[0, 1.12, -1.35, 1.45, 0.16], [2.4, 1.16, -1.3, 1.45, 0.16], [4.2, 1.26, -1.25, 1.35, 0.13], [4.65, 1.28, -1.1, 1.0, 0.08]]); K.kanat((j, i) => j === 2 ? sari : kir, [[0, 3, -1.75, 1.5, 0.17], [2.4, 3.03, -1.7, 1.5, 0.17], [4.5, 3.1, -1.65, 1.4, 0.13], [4.95, 3.12, -1.5, 1.05, 0.08]]);
  iki(s => { for(const x of [2.3, 3.9]) for(const z of [-1.0, -0.2]) K.boru(ahsap, [s * x, 1.2, z], [s * x, 3.05, z - 0.4], 0.045, 6); for(const z of [-1.25, -0.4]) K.boru(ahsap, [s * 0.4, 2.05, z], [s * 0.55, 3.0, z - 0.2], 0.04, 6);
    for(const [a, b] of [[[0.6, 1.2], [2.3, 3.0]], [[0.6, 3.0], [2.3, 1.2]], [[2.3, 1.2], [3.9, 3.05]], [[2.3, 3.0], [3.9, 1.25]]]) K.boru(0xaab2bd, [s * a[0], a[1], -0.85], [s * b[0], b[1], -0.85], 0.01, 3); });
  for(const z of [-0.35, 0.65]){ K.sil(SIYAH, 0.3, 0.3, 0.06, 0, 2.18, z); K.halka(0x7c4a1e, 0.3, 0.05, 0, 2.2, z, Math.PI / 2); K.cokgen(CAM, [[-0.24, 2.2, z - 0.36], [0.24, 2.2, z - 0.36], [0.18, 2.5, z - 0.24], [-0.18, 2.5, z - 0.24]], [0, 0.3, -1]); }
  K.kure(0x7c4a1e, 0.17, 0.19, 0.18, 0, 2.52, 0.68); K.kure(0xe0a983, 0.12, 0.13, 0.08, 0, 2.48, 0.55, 8, 6); K.kutu(SIYAH, 0.24, 0.07, 0.06, 0, 2.53, 0.49); K.kutu(0x6b4423, 0.4, 0.3, 0.26, 0, 2.25, 0.72); K.tup(P(0xdc2626), [[0.75, 0.08, 0.05, 2.36], [1.2, 0.07, 0.04, 2.42], [1.6, 0.06, 0.03, 2.36]]); // pilot ve atkısı
  K.kanat(kir, [[0, 1.8, 2.0, 1.05, 0.09], [1.65, 1.82, 2.25, 0.7, 0.06]]); K.kuyruk((j, i) => i >= 2 && i <= 6 ? P(BEYAZ) : kir, [[1.75, 1.7, 1.3, 0.1], [2.4, 2.0, 1.15, 0.08], [2.95, 2.35, 0.75, 0.05]]);
  const T = yapici(); iki(s => { inis(T, s * 0.95, -1.15, 0.4, 0.36); T.boru(sari, [s * 0.35, 1.05, -1.3], [s * 0.95, 0.36, -1.15], 0.05, 6); T.boru(sari, [s * 0.35, 1.05, -0.5], [s * 0.95, 0.36, -1.15], 0.05, 6); }); T.boru(KOYU, [-0.95, 0.36, -1.15], [0.95, 0.36, -1.15], 0.045, 6); K.boru(KOYU, [0, 1.55, 2.5], [0, 0.14, 2.85], 0.045, 5); K.sil(SIYAH, 0.14, 0.14, 0.09, 0, 0.14, 2.88, 'x', 10);
  K.bitir(g); takimEkle(g, T, 1.05); pervane(g, 1.55, -2.42, 1.3, 0xcf2424); return g;
}
function motorKaport(K, r, x, y, z, R, L){ // jet motoru
  K.tup((j, i) => j === 0 ? KROM : r, [[z, R * 0.92, R * 0.92, y, 2, x], [z + L * 0.08, R, R, y, 2, x], [z + L * 0.45, R * 1.02, R * 1.02, y, 2, x], [z + L * 0.85, R * 0.72, R * 0.72, y, 2, x]], 12, false);
  K.sil(0x14171b, R * 0.86, R * 0.86, 0.04, x, y, z + L * 0.12, 'z'); for(let i = 0; i < 8; i++) K.kutu(0x7b828c, R * 0.07, R * 0.75, 0.02, x + Math.sin(i / 8 * TAU) * R * 0.45, y + Math.cos(i / 8 * TAU) * R * 0.45, z + L * 0.1, 0, 0, -i / 8 * TAU); K.tup(0xd7dce2, [[z + L * 0.02, 0.01, 0.01, y, 2, x], [z + L * 0.12, R * 0.24, R * 0.24, y, 2, x]], 8);
  K.tup(0x4b5563, [[z + L * 0.8, R * 0.6, R * 0.6, y, 2, x], [z + L, R * 0.46, R * 0.46, y, 2, x]], 10); K.tup(0x2a2f36, [[z + L * 0.95, R * 0.3, R * 0.3, y, 2, x], [z + L * 1.15, 0.02, 0.02, y, 2, x]], 8);
}
function yolcuUcagi(){
  const g = new THREE.Group(), K = yapici(), ak = P(BEYAZ), mavi = P(0x1746b5), y = 2.55;
  K.tup((j, i) => i >= 7 && i <= 9 ? P(0xcfd6de) : i === 6 || i === 10 ? mavi : j >= 7 ? mavi : ak, [[-7.9, 0.12, 0.12, y - 0.25], [-7.6, 0.5, 0.46, y - 0.2], [-7.0, 0.92, 0.88, y - 0.1], [-6.0, 1.24, 1.22, y], [-4.5, 1.32, 1.32, y], [3.2, 1.32, 1.32, y], [4.6, 1.16, 1.2, y + 0.12], [6.2, 0.68, 0.78, y + 0.48], [7.8, 0.18, 0.24, y + 0.85]]);
  // kokpit camları, pencereler, kapılar
  K.or(CAM, [[-7.02, 0.62, 0.5], [-6.35, 0.96, 0.94]].map(([z, w, h]) => [-1, -0.5, 0, 0.5, 1].map(q => [q * w * 1.03, y + h + 0.03 - 0.42 * q * q * w, z])), false, false);
  iki(s => { for(const [a, z] of [[0, -6.7], [0.32, -6.6]]) K.boru(ak, [s * a * 1.4, y + 0.56 - a * 0.1, -7.0], [s * a * 2.1, y + 1.0 - a * 0.35, -6.35], 0.03, 4); });
  for(let i = 0; i < 17; i++){ const z = -4.9 + i * 0.5; if(i === 8) continue; K.yan(CAM, 1.0, [[z, y + 0.28, 1.31], [z + 0.24, y + 0.28, 1.31], [z + 0.24, y + 0.6, 1.2], [z, y + 0.6, 1.2]]); }
  for(const z of [-5.75, 3.55]) iki(s => K.hat(0x8d96a3, [[s * 1.31, y - 0.35, z], [s * 1.22, y + 0.62, z], [s * 1.22, y + 0.62, z + 0.6], [s * 1.31, y - 0.35, z + 0.6]], 0.018, 4));
  // kanatlar, kanat ucu, motorlar
  K.kanat((j, i) => j === 3 ? mavi : P(0xdde3ea), [[0, 1.75, -1.9, 4.2, 0.5], [1.3, 1.78, -1.6, 3.7, 0.46], [4.2, 2.0, 0.2, 2.1, 0.28], [8.1, 2.32, 2.2, 1.15, 0.14], [8.5, 3.25, 2.95, 0.55, 0.05]]);
  iki(s => { motorKaport(K, ak, s * 3.1, 1.12, -1.9, 0.62, 2.3); K.kutu(0xdde3ea, 0.14, 0.4, 1.4, s * 3.1, 1.78, -0.6); K.kutu(I(s > 0 ? 0x22c55e : 0xef4444), 0.08, 0.06, 0.2, s * 8.15, 2.36, 2.2); for(const x of [2.4, 4.6, 6.2]) K.tup(0xcfd6de, [[1.4 + x * 0.12, 0.06, 0.08, 1.78 + x * 0.04, 2, s * x], [2.6 + x * 0.12, 0.05, 0.05, 1.76 + x * 0.04, 2, s * x]], 6); });
  K.kanat(ak, [[0, y + 0.75, 5.6, 1.9, 0.18], [3.1, y + 0.95, 6.9, 0.9, 0.08]]); K.kuyruk(mavi, [[y + 0.9, 4.4, 3.2, 0.26], [y + 1.7, 5.4, 2.4, 0.2], [y + 3.5, 6.9, 1.3, 0.1]]);
  iki(s => { K.cokgen(ak, [[s * 0.14, y + 1.95, 6.7], [s * 0.12, y + 2.8, 7.25], [s * 0.12, y + 2.15, 7.5]], [s, 0, 0]); K.cokgen(ak, [[s * 0.12, y + 2.15, 7.62], [s * 0.1, y + 2.85, 7.4], [s * 0.1, y + 2.75, 7.95]], [s, 0, 0]); });
  const T = yapici(); inis(T, 0, -5.8, y - 1, 0.32, true); iki(s => { inis(T, s * 1.5, 0.9, 1.9, 0.42, true); }); K.kutu(I(0xef4444), 0.12, 0.1, 0.2, 0, y + 1.38, 0);
  K.bitir(g); takimEkle(g, T, 1.9); return g;
}
function ozelJet(){
  const g = new THREE.Group(), K = yapici(), ak = P(0xf7f8fa), lac = P(0x14284b), altin = P(0xc9a24a), y = 1.75;
  K.tup((j, i) => i >= 6 && i <= 10 ? lac : i === 5 || i === 11 ? altin : ak, [[-6.1, 0.05, 0.05, y - 0.22], [-5.7, 0.3, 0.26, y - 0.18], [-5.0, 0.55, 0.52, y - 0.08], [-4.0, 0.74, 0.76, y], [1.8, 0.76, 0.78, y], [3.2, 0.6, 0.64, y + 0.1], [4.6, 0.28, 0.32, y + 0.32], [5.5, 0.06, 0.08, y + 0.45]]);
  K.or(CAM, [[-4.95, 0.42, 0.42], [-4.15, 0.62, 0.71]].map(([z, w, h]) => [-1, -0.5, 0, 0.5, 1].map(q => [q * w * 1.12, y + h + 0.03 - 0.5 * q * q * w, z])), false, false); K.boru(ak, [0, y + 0.45, -4.97], [0, y + 0.75, -4.13], 0.03, 4);
  for(let i = 0; i < 6; i++){ const z = -2.7 + i * 0.7; iki(s => K.cokgen(CAM, Array.from({length: 8}, (_, k) => { const t = k / 8 * TAU, v = Math.sin(t) * 0.15; return [s * (0.755 - Math.max(0, v + 0.12) * 0.3), y + 0.22 + v, z + Math.cos(t) * 0.19]; }), [s, 0, 0])); }
  iki(s => K.hat(0x8d96a3, [[s * 0.765, y - 0.35, -3.75], [s * 0.7, y + 0.42, -3.75], [s * 0.7, y + 0.42, -3.2], [s * 0.765, y - 0.35, -3.2]], 0.014, 4));
  K.kanat((j, i) => j === 2 ? altin : P(0xe4e8ed), [[0, 1.3, -0.9, 2.9, 0.3], [0.8, 1.33, -0.5, 2.4, 0.26], [4.9, 1.62, 1.6, 0.95, 0.1], [5.2, 2.35, 2.2, 0.45, 0.04]]);
  iki(s => { motorKaport(K, ak, s * 1.15, y + 0.42, 1.7, 0.42, 2.0); K.kutu(ak, 0.5, 0.12, 1.1, s * 0.75, y + 0.4, 2.6); K.kutu(I(s > 0 ? 0x22c55e : 0xef4444), 0.06, 0.05, 0.16, s * 4.95, 1.66, 1.65); });
  K.kuyruk(lac, [[y + 0.45, 2.9, 2.3, 0.18], [y + 2.2, 4.6, 1.3, 0.1]]); K.kanat(ak, [[0, y + 2.2, 4.5, 1.25, 0.1], [2.0, y + 2.26, 5.2, 0.6, 0.05]]); K.tup(ak, [[4.3, 0.03, 0.04, y + 2.22], [4.7, 0.1, 0.1, y + 2.22], [6.1, 0.03, 0.03, y + 2.22]], 8);
  const T = yapici(); inis(T, 0, -4.3, 1.1, 0.24, true); iki(s => inis(T, s * 1.35, 0.9, 1.3, 0.3)); K.bitir(g); takimEkle(g, T, 1.3); return g;
}
function savasJeti(){
  const g = new THREE.Group(), K = yapici(), a = 0x7a848f, k = 0x59636e, y = 1.7;
  K.tup((j, i) => j < 2 ? 0x3d454e : i >= 6 && i <= 10 ? 0x9aa4ae : a, [[-6.7, 0.02, 0.02, y - 0.12], [-6.0, 0.2, 0.18, y - 0.1], [-5.2, 0.38, 0.34, y - 0.04], [-4, 0.55, 0.5, y], [-2.4, 0.66, 0.58, y + 0.02, 2.4], [0, 0.95, 0.56, y, 3], [2.4, 1.0, 0.5, y, 3.4], [3.6, 0.92, 0.42, y, 3.4]]);
  K.boru(0x3d454e, [0, y - 0.12, -6.7], [0, y - 0.12, -7.4], 0.02, 4);
  K.tup(CAM, [[-4.3, 0.1, 0.05, y + 0.42], [-3.6, 0.34, 0.36, y + 0.5], [-2.7, 0.38, 0.5, y + 0.52], [-1.6, 0.26, 0.3, y + 0.5], [-0.8, 0.08, 0.1, y + 0.5]]); K.halka(k, 0.44, 0.03, 0, y + 0.5, -3.1, 0, 0, 4, 12); K.tup(a, [[-1.7, 0.24, 0.26, y + 0.5], [0, 0.3, 0.24, y + 0.42], [2.5, 0.16, 0.12, y + 0.4]]);
  iki(s => { // hava alıkları, kanat kökü, kanatlar, kuyruklar, motorlar, füzeler
    K.tup((j, i) => j === 0 ? 0x101316 : a, [[-2.5, 0.27, 0.36, y - 0.1, 5, s * 0.92], [-2.42, 0.3, 0.4, y - 0.1, 5, s * 0.92], [-0.5, 0.34, 0.42, y - 0.08, 5, s * 0.95], [1.5, 0.3, 0.36, y, 4, s * 0.86]]);
    K.sil(k, 0.46, 0.5, 0.9, s * 0.5, y, 3.9, 'z'); K.sil(0x2d3238, 0.42, 0.34, 0.5, s * 0.5, y, 4.5, 'z'); K.sil(I(0xff8a2b), 0.27, 0.27, 0.04, s * 0.5, y, 4.74, 'z'); K.sil(I(0xffe2a8), 0.14, 0.14, 0.05, s * 0.5, y, 4.75, 'z');
    K.sil(BEYAZ, 0.08, 0.08, 2.3, s * 4.75, 1.72, 1.7, 'z', 8); K.tup(0xd92727, [[0.2, 0.01, 0.01, 1.72, 2, s * 4.75], [0.55, 0.08, 0.08, 1.72, 2, s * 4.75]], 8); K.sil(BEYAZ, 0.11, 0.11, 2.4, s * 2.9, 1.15, 1.2, 'z', 8); K.tup(0x3d454e, [[-0.5, 0.01, 0.01, 1.15, 2, s * 2.9], [0.02, 0.11, 0.11, 1.15, 2, s * 2.9]], 8);
    K.kutu(k, 0.08, 0.4, 1, s * 2.9, 1.42, 1.2); for(const q of [[0.3, 0], [0, 0.3]]) { K.kutu(k, 0.03 + q[0], 0.03 + q[1], 0.3, s * 4.75, 1.72, 2.6, 0, 0, 0, 0); K.kutu(k, 0.03 + q[0] * 1.4, 0.03 + q[1] * 1.4, 0.35, s * 2.9, 1.15, 2.2, 0, 0, 0, 0); }
    K.kuyruk((j, i) => i >= 3 && i <= 5 ? 0x3d454e : a, [[y + 0.3, 2.0, 2.4, 0.14], [y + 2.3, 3.7, 1.2, 0.07, s * 0.55]], s * 0.85);
    K.cokgen(P(0xd92727), [[s * 1.31, y + 1.55, 3.3], [s * 1.33, y + 1.6, 4.3], [s * 1.38, y + 1.8, 4.3], [s * 1.37, y + 1.75, 3.5]], [s, 0, 0]);
  });
  K.kanat((j, i) => j === 0 ? k : a, [[0.5, y + 0.05, -3.4, 5.6, 0.1], [1.15, y + 0.04, -1.5, 4.6, 0.2], [4.7, y, 1.5, 1.5, 0.08]]); K.kanat(a, [[0.9, y - 0.05, 3.1, 1.7, 0.12], [2.7, y - 0.05, 4.3, 0.8, 0.05]]);
  const T = yapici(); inis(T, 0, -3.6, 1.2, 0.25); iki(s => inis(T, s * 1.25, 1.2, 1.4, 0.34)); K.bitir(g); takimEkle(g, T, 1.4); return g;
}
function helikopter(rotor){
  const g = new THREE.Group(), K = yapici(), b = P(0x1660b8), ak = P(BEYAZ), kir = P(0xd92727);
  K.tup((j, i) => i >= 6 && i <= 10 ? ak : i === 11 || i === 5 ? kir : b, [[-2.35, 0.1, 0.1, 1.2], [-2.1, 0.55, 0.42, 1.2], [-1.4, 0.98, 0.7, 1.28, 2.4], [-0.4, 1.12, 0.86, 1.38, 2.6], [0.8, 1.05, 0.86, 1.42, 2.6], [1.7, 0.62, 0.62, 1.62, 2.2], [2.5, 0.32, 0.34, 1.8]]);
  K.tup(CAM, [[-2.2, 0.42, 0.18, 1.42], [-1.75, 0.78, 0.5, 1.52, 2.4], [-1.0, 1.02, 0.7, 1.62, 2.6], [-0.3, 1.09, 0.72, 1.66, 2.8], [0.55, 1.05, 0.66, 1.62, 2.8]]);
  K.tup(b, [[-0.75, 0.55, 0.05, 2.32, 3], [-0.3, 0.8, 0.12, 2.36, 3], [0.9, 0.72, 0.14, 2.3, 3], [1.6, 0.4, 0.1, 2.1, 3]]); iki(s => { K.boru(b, [s * 0.98, 1.3, -1.15], [s * 0.7, 2.28, -0.6], 0.045, 5); K.boru(b, [s * 1.12, 1.3, -0.25], [s * 0.82, 2.34, -0.2], 0.05, 5); K.kutu(SIYAH, 0.03, 0.05, 0.2, s * 1.13, 1.35, 0.35); }); K.boru(b, [0, 1.42, -2.25], [0, 2.3, -0.9], 0.03, 5);
  K.tup((j, i) => j === 0 ? SIYAH : ak, [[-0.35, 0.3, 0.2, 2.62, 3], [0.1, 0.42, 0.28, 2.62, 3], [1.1, 0.4, 0.28, 2.58, 3], [1.8, 0.2, 0.2, 2.4, 2.4]]); iki(s => K.boru(0x4b5563, [s * 0.32, 2.62, 1.2], [s * 0.52, 2.72, 1.75], 0.12, 8));
  K.tup((j, i) => j === 1 ? kir : b, [[2.2, 0.36, 0.38, 1.78], [4.4, 0.2, 0.22, 1.98], [4.9, 0.18, 0.2, 2.02], [6.3, 0.1, 0.12, 2.15]]); K.kuyruk((j, i) => b, [[1.75, 5.9, 0.8, 0.1], [2.3, 5.7, 0.95, 0.12], [3.4, 6.5, 0.55, 0.06]]); K.kanat(ak, [[0, 2.02, 4.6, 0.6, 0.08], [1.05, 2.02, 4.75, 0.42, 0.05]]); K.kutu2(kir, 0.04, 0.45, 0.5, 1.05, 2.05, 4.95);
  K.sil(SIYAH, 0.07, 0.07, 0.3, 0.2, 2.75, 6.45, 'x', 8); for(let i = 0; i < 2; i++) K.kutu(SIYAH, 0.03, 1.5, 0.14, 0.34, 2.75, 6.45, i * Math.PI / 2 + 0.4); K.sil(KROM, 0.09, 0.09, 0.05, 0.36, 2.75, 6.45, 'x', 8);
  iki(s => { K.hat(0xaab2bd, [[s * 1.15, 0.22, -2.0], [s * 1.15, 0.07, -1.7], [s * 1.15, 0.07, 1.7]], 0.06, 6); for(const z of [-0.95, 0.95]) K.boru(0xaab2bd, [s * 1.15, 0.08, z], [s * 0.6, 0.78, z], 0.05, 6); K.kutu(KOYU, 0.2, 0.03, 0.8, s * 1.1, 0.42, -0.4); });
  K.sil(0x4b5563, 0.09, 0.13, 0.5, 0, 2.98, 0.2); K.sil(I(0xfff6d8), 0.12, 0.12, 0.1, 0, 0.78, -1.7, 'z', 10); K.kutu(I(0xef4444), 0.1, 0.08, 0.1, 0, 3.42, 6.8);
  K.bitir(g);
  const R = yapici(); R.sil(KOYU, 0.2, 0.26, 0.16, 0, 0, 0); R.sil(KROM, 0.08, 0.12, 0.16, 0, 0.12, 0, 'y', 8);
  for(let i = 0; i < 4; i++){ const v = R.kova.n, a = v.p.length; R.kutu(0x4b5563, 0.1, 0.05, 0.8, 0, 0.02, -0.5); R.kutu(SIYAH, 0.28, 0.035, 3.9, 0, 0.03, -2.75, 0, 0, 0.08); R.kutu(0xfacc15, 0.285, 0.038, 0.35, 0, 0.03, -4.55, 0, 0, 0.08); R.tasi(v, a, 0, 0, 0, 0, i * Math.PI / 2, 0); }
  R.bitir(rotor); rotor.position.set(0, 3.25, 0.2); const d = new THREE.Mesh(new THREE.CircleGeometry(4.7, 24).rotateX(-Math.PI / 2), PERVANE_M); rotor.add(d); rotor.name = 'rotor'; g.add(rotor);
  return g;
}

// ===== gemiler (su çizgisi y=0) =====
const kabin = (K, r, S) => K.tup(r, S.map(q => [q[0], q[1], q[2], q[3], q[4] || 7]), 16);
function yat(){
  const g = new THREE.Group(), K = yapici(), ak = P(BEYAZ), lac = P(0x12305c), tik = 0xb98550;
  K.tekne((j, i) => i < 2 ? P(0x7a1f1f) : i === 2 ? ak : i === 3 ? lac : ak, [[-8.4, 0.05, 2.3, -0.6, 1.7], [-7.4, 0.85, 2.2, -0.7, 1.2], [-5.6, 1.75, 2.05, -0.75, 0.6], [-3, 2.42, 1.85, -0.75], [0.5, 2.62, 1.7, -0.75], [4, 2.58, 1.6, -0.7], [6.4, 2.42, 1.55, -0.6]], tik);
  kabin(K, CAM, [[-4.6, 0.7, 0.12, 1.85], [-2.6, 1.72, 0.62, 2.3], [2.6, 1.9, 0.68, 2.3], [3.1, 1.88, 0.66, 2.28]]); kabin(K, ak, [[-3.4, 1.3, 0.09, 2.9], [-2.4, 1.95, 0.11, 2.98], [3.8, 2.2, 0.11, 2.98], [4.4, 2.0, 0.09, 2.96]]); kabin(K, ak, [[-4.9, 0.9, 0.16, 1.8], [-2.8, 1.84, 0.2, 1.76], [3.1, 1.96, 0.2, 1.72]]);
  iki(s => { for(const z of [-1.2, 0.4, 2.0]) K.boru(ak, [s * 1.93, 1.75, z - 0.3], [s * 1.9, 2.95, z + 0.2], 0.06, 5); for(let i = 0; i < 5; i++) K.cokgen(CAM, Array.from({length: 8}, (_, k) => [s * (2.18 + i * 0.09 + Math.sin(k / 8 * TAU) * 0.02), 0.72 + Math.sin(k / 8 * TAU) * 0.13, -3.6 + i * 1.1 + Math.cos(k / 8 * TAU) * 0.3]), [s, 0, 0]); });
  // üst köprü, radar kemeri
  K.or(CAM, [[-2.2, 1.35, 0], [-1.75, 1.25, 0.55]].map(([z, w, h]) => [-1, -0.8, 0, 0.8, 1].map(q => [q * w, 3.1 + h, z + Math.abs(q) * 0.5 * (Math.abs(q) > 0.9 ? 2.4 : 0.6)])), false, false);
  K.kutu(BEYAZ, 0.9, 0.55, 0.5, 0.35, 3.35, -1.15); K.halka(SIYAH, 0.2, 0.025, 0.35, 3.62, -0.85, 0.5); for(const x of [-0.5, 0.5]) { K.kutu(0xf1ece2, 0.75, 0.3, 0.7, x, 3.25, 0.05); K.kutu(0xf1ece2, 0.75, 0.6, 0.18, x, 3.5, 0.42); }
  K.kutu(0xf1ece2, 2.8, 0.34, 0.8, 0, 3.24, 2.7); K.kutu(lac, 2.8, 0.4, 0.2, 0, 3.5, 3.15); iki(s => K.or(ak, [[1.2, 3.05], [1.55, 4.3], [1.9, 4.75]].map(([z, y]) => [[s * 1.75, y, z], [s * 1.75, y, z + 0.6], [s * 1.6, y, z + 0.6], [s * 1.6, y, z]]))); K.kutu(ak, 3.6, 0.14, 0.75, 0, 4.78, 2.2); K.kure(ak, 0.36, 0.26, 0.36, 0, 5.05, 2.2); K.kutu(BEYAZ, 1.1, 0.08, 0.14, 0, 5.4, 2.2, 0, 0.5); K.boru(KROM, [0, 5.1, 2.2], [0, 5.4, 2.2], 0.04, 5); K.boru(KROM, [0.8, 4.8, 2.3], [0.9, 6.6, 2.7], 0.015, 4);
  // güverte: minder, arka oturma, platform
  K.kutu(0xf1ece2, 1.9, 0.18, 1.5, 0, 2.05, -5.0); K.kutu(lac, 1.92, 0.05, 0.12, 0, 2.15, -4.9); K.kutu(0xf1ece2, 3, 0.4, 0.7, 0, 1.65, 5.5); K.kutu(0xf1ece2, 3, 0.7, 0.2, 0, 1.85, 5.9); K.kutu(tik, 1.3, 0.07, 0.8, 0, 2.0, 4.5); K.sil(KROM, 0.06, 0.06, 0.5, 0, 1.75, 4.5); K.kutu(tik, 4.2, 0.12, 1.2, 0, 0.45, 6.9); K.kutu2(ak, 0.9, 0.5, 1.0, 1.5, 0.45, 6.6);
  const ray = [[0.05, 2.32, -8.2], [0.85, 2.2, -7.35], [1.68, 2.06, -5.6], [2.3, 1.86, -3.2], [2.45, 1.78, -1.4]]; iki(s => { K.korkuluk(KROM, ray.map(q => [s * q[0], q[1], q[2]]), 0.6); K.sil(P(0x1d4ed8), 0.16, 0.16, 0.7, s * 2.72, 0.9, 1.2, 'y', 10); K.sil(P(0x1d4ed8), 0.16, 0.16, 0.7, s * 2.72, 0.9, 3.6, 'y', 10); K.kutu(I(s > 0 ? 0x22c55e : 0xef4444), 0.1, 0.12, 0.2, s * 1.85, 4.8, 2.0); });
  K.boru(KROM, [0, 1.5, 6.3], [0, 2.9, 6.8], 0.03, 5); K.kutu(P(0xdc2626), 0.03, 0.5, 0.8, 0, 2.6, 7.15); K.kutu(KROM, 0.3, 0.3, 0.12, 0.5, 1.4, -7.5);
  return K.bitir(g);
}
function balikci(){
  const g = new THREE.Group(), K = yapici(), yes = P(0x14633c), ak = P(BEYAZ), tahta = 0xa9793f;
  K.tekne((j, i) => i < 2 ? P(0x8a2a22) : i === 2 || i === 3 ? yes : ak, [[-5.4, 0.05, 2.1, -0.4, 0.8], [-4.6, 0.95, 1.85, -0.6, 0.5], [-3.2, 1.6, 1.55, -0.7, 0.2], [-1, 1.95, 1.3, -0.75], [2, 1.95, 1.2, -0.75], [3.8, 1.7, 1.3, -0.6], [4.4, 1.45, 1.4, -0.5]], tahta, 0.4);
  // kaptan köşkü
  K.kutu(P(0xf3e8c8), 2.3, 2.0, 2.3, 0, 1.75, 2.1); K.kutu(P(0xb91c1c), 2.8, 0.14, 2.9, 0, 2.84, 2.0); K.on(SIYAH, 0.94, -1.0, 1.0, 1.85, 2.6, 0.06); for(const x of [-0.95, -0.31, 0.33]) K.on(CAM, 0.93, x, x + 0.6, 1.9, 2.55, 0.05); K.pencere(SIYAH, 1.16, 1.2, 2.2, 1.85, 2.6); K.pencere(CAM, 1.17, 1.26, 2.14, 1.91, 2.54); K.on(P(0x7c4a1e), 3.262, -0.4, 0.4, 0.85, 2.5, 0.05, 1); K.sil(CAM, 0.16, 0.16, 0.05, 0, 2.05, 3.29, 'z');
  K.kutu(BEYAZ, 1.0, 0.09, 0.14, 0, 3.4, 1.8, 0, 0.7); K.boru(KROM, [0, 2.9, 1.8], [0, 3.4, 1.8], 0.05, 6); K.sil(0x3b4048, 0.14, 0.14, 0.9, 0.7, 3.3, 2.7, 'y', 10); K.sil(P(0xb91c1c), 0.15, 0.15, 0.2, 0.7, 3.6, 2.7, 'y', 10); iki(s => { K.halka(P(0xf97316), 0.24, 0.07, s * 1.2, 1.4, 2.75, 0, Math.PI / 2); K.kutu(I(s > 0 ? 0x22c55e : 0xef4444), 0.08, 0.14, 0.2, s * 1.3, 3.0, 1.0); });
  // direk, bumba, ağ, halatlar
  K.boru(tahta, [0, 0.8, -1.2], [0, 5.6, -1.2], 0.12, 8, 0.07); K.boru(tahta, [0, 1.7, -1.1], [0, 4.4, 1.6 - 0.9], 0.08, 6); K.boru(tahta, [-1.3, 4.6, -1.2], [1.3, 4.6, -1.2], 0.05, 5); for(const q of [[-1.8, 1.5, -2.6], [1.8, 1.5, -2.6], [0, 2.1, -5.2], [-1.8, 1.3, 0.8], [1.8, 1.3, 0.8]]) K.boru(0x3b3a35, [0, 5.4, -1.2], q, 0.012, 3); K.sil(I(0xfff3c4), 0.09, 0.09, 0.14, 0, 5.7, -1.2, 'y', 8);
  for(let i = 0; i < 7; i++) K.kure(i % 2 ? 0x2f7f86 : 0x3b9299, 0.45 - i * 0.03, 0.22, 0.4, -0.75 + (i % 3) * 0.32, 1.12 + (i % 2) * 0.14, -2.5 + (i % 4) * 0.3, 8, 6); for(let i = 0; i < 5; i++) K.kure(P(0xf97316), 0.13, 0.13, 0.13, -0.8 + i * 0.36, 1.4, -2.1 + (i % 2) * 0.35, 8, 6);
  for(const [x, z, r] of [[1.1, -0.4, 0x2563eb], [1.15, 0.3, 0xe6a817], [-1.15, 0.2, 0x2563eb]]){ K.kutu(r, 0.75, 0.36, 0.55, x, 1.1, z); K.kutu(0xc9d4dc, 0.65, 0.06, 0.45, x, 1.28, z); for(let i = 0; i < 3; i++) K.kure(0x9fb3c1, 0.07, 0.05, 0.24, x - 0.2 + i * 0.2, 1.34, z, 6, 4); } K.sil(0x6b7280, 0.25, 0.25, 0.7, 0, 1.2, -0.3, 'x'); K.sil(0xc9b27a, 0.22, 0.22, 0.45, 0, 1.2, -0.3, 'x');
  iki(s => { for(const z of [-2.4, -0.4, 1.6]) K.halka(SIYAH, 0.26, 0.1, s * (z < -2 ? 1.9 : 2.08), 0.75, z, 0, Math.PI / 2, 6, 10); K.korkuluk(0xd6dbe1, [[s * 0.1, 2.1, -5.2], [s * 0.95, 1.87, -4.5], [s * 1.55, 1.58, -3.2]], 0.45); });
  return K.bitir(g);
}
function yelkenli(){
  const g = new THREE.Group(), K = yapici(), ak = P(BEYAZ), tik = 0xb98550, bez = 0xfbf7ea;
  K.tekne((j, i) => i < 2 ? P(0x1e3a5f) : i === 3 ? P(0x1e3a5f) : ak, [[-5.9, 0.05, 1.45, -0.2, 1.3], [-4.6, 0.65, 1.32, -0.45, 0.7], [-2.6, 1.25, 1.18, -0.55, 0.2], [0, 1.58, 1.08, -0.6], [2.6, 1.5, 1.05, -0.5], [4.6, 1.12, 1.1, -0.2]], tik, 0.08);
  K.kuyruk(0x3b4048, [[-2.0, -0.6, 1.5, 0.2], [-0.4, -0.9, 2.2, 0.24]]);
  kabin(K, ak, [[-2.6, 0.5, 0.08, 1.12, 4], [-1.9, 0.85, 0.3, 1.2, 4], [1.2, 1.0, 0.42, 1.22, 4], [1.5, 0.98, 0.4, 1.2, 4]]); iki(s => { K.cokgen(CAM, [[s * 0.9, 1.25, -1.5], [s * 1.0, 1.25, 0.9], [s * 0.95, 1.46, 0.8], [s * 0.86, 1.42, -1.3]], [s, 0, 0]); K.cokgen(CAM, [[s * 0.9, 1.27, -1.5], [s * 1.02, 1.27, 0.9], [s * 0.975, 1.45, 0.8], [s * 0.88, 1.41, -1.3]], [s, 0, 0]); });
  K.kutu(0x5b3a1e, 0.6, 0.35, 0.05, 0, 1.35, 1.52); K.kutu2(tik, 0.4, 0.3, 2.0, 0.85, 1.1, 2.7); K.halka(KROM, 0.42, 0.025, 0, 1.75, 3.5, 0, 0, 4, 14); for(let i = 0; i < 3; i++) K.boru(KROM, [Math.cos(i * 1.05) * 0.4, 1.75 + Math.sin(i * 1.05) * 0.4, 3.5], [-Math.cos(i * 1.05) * 0.4, 1.75 - Math.sin(i * 1.05) * 0.4, 3.5], 0.012, 3); K.boru(BEYAZ, [0, 1.0, 3.6], [0, 1.75, 3.54], 0.08, 6);
  K.boru(KROM, [0, 1.1, -1.2], [0, 11.2, -1.1], 0.09, 8, 0.05); K.boru(KROM, [0, 2.35, -1.1], [0.25, 2.3, 3.4], 0.07, 6); K.boru(KROM, [-0.75, 6.4, -1.1], [0.75, 6.4, -1.1], 0.03, 5);
  // rüzgârla şişmiş yelkenler
  const yelken = (a, b, c, sis, kir) => { const n = 7, m = 4, N = (i, j) => { const t = i / n, u = j / m, k = sis * Math.sin(u * Math.PI) * Math.sin(Math.min(1, (1 - t) * 1.25) * Math.PI * 0.8 + 0.2); return [0, 1, 2].map(q => { const sol = a[q] + (c[q] - a[q]) * t, sag = b[q] + (c[q] - b[q]) * t; return sol + (sag - sol) * u + (q === 0 ? k : 0); }); };
    for(let i = 0; i < n; i++) for(let j = 0; j < m; j++) K.cokgen(i === kir ? P(0x1d4ed8) : i === kir + 1 ? P(0xdc2626) : bez, [N(i, j), N(i, j + 1), N(i + 1, j + 1), N(i + 1, j)], [1, 0, 0]); };
  yelken([0, 2.45, -1.05], [0.25, 2.4, 3.35], [0, 11, -1.05], 0.75, 4); yelken([0, 1.7, -5.7], [0.45, 1.9, -0.7], [0, 9.6, -1.25], 0.7, 9);
  for(const q of [[-1.5, 1.1, -0.6], [1.5, 1.1, -0.6], [0, 1.5, -5.8], [0, 1.15, 4.5]]) K.boru(0x8d96a3, [0, 11, -1.1], q, 0.012, 3);
  iki(s => { K.korkuluk(KROM, [[s * 0.08, 1.45, -5.6], [s * 0.6, 1.33, -4.6], [s * 1.18, 1.2, -2.6], [s * 1.5, 1.1, 0], [s * 1.42, 1.07, 2.6], [s * 1.05, 1.1, 4.5]], 0.5, 0.018); K.sil(P(0x1d4ed8), 0.12, 0.12, 0.5, s * 1.7, 0.7, 0.8, 'y', 8); }); K.halka(P(0xf97316), 0.24, 0.07, 0, 1.45, 4.62); K.kutu(P(0xdc2626), 0.02, 0.35, 0.55, 0, 2.1, 4.95); K.boru(KROM, [0, 1.1, 4.5], [0, 2.3, 4.68], 0.02, 4); K.kutu(P(0xdc2626), 0.02, 0.2, 0.45, 0, 11.2, -0.85);
  return K.bitir(g);
}
function surat(){
  const g = new THREE.Group(), K = yapici(), kir = P(0xd61f26), ak = P(BEYAZ), deri = 0xf1ece2;
  K.tekne((j, i) => i < 2 ? ak : i === 3 ? P(0x15181d) : kir, [[-5.6, 0.04, 1.15, 0.2, 1.6], [-4.8, 0.55, 1.18, -0.1, 1.0], [-3.4, 1.08, 1.12, -0.35, 0.4], [-1.4, 1.42, 1.02, -0.45], [1.5, 1.5, 0.95, -0.45], [4, 1.42, 0.9, -0.4]], kir, 0.02);
  K.or(ak, [[-4.9, 0.12], [-3.4, 0.36], [-1.5, 0.44]].map(([z, w]) => [[-w, 1.12 - (z + 4.9) * 0.028, z], [-w, 1.2 - (z + 4.9) * 0.03, z], [w, 1.2 - (z + 4.9) * 0.03, z], [w, 1.12 - (z + 4.9) * 0.028, z]]));
  K.kutu(0x2a2f36, 2.3, 0.1, 3.4, 0, 0.98, 0.75, 0, 0, 0, 0); // kokpit
  K.or(CAM, [[1.0, -1.35, 1.0], [1.55, -0.85, 0.9]].map(([y, z, w]) => [-1.25, -0.95, 0, 0.95, 1.25].map(q => [q * w, y - (Math.abs(q) > 1 ? (y - 1) * 0.35 : 0), z + (Math.abs(q) > 1 ? 1.0 : Math.abs(q) * 0.25)])), false, false); K.hat(KROM, [-1.25, -0.95, 0, 0.95, 1.25].map(q => [q * 0.9, 1.55 - (Math.abs(q) > 1 ? 0.19 : 0), -0.85 + (Math.abs(q) > 1 ? 1.0 : Math.abs(q) * 0.25)]), 0.022, 5);
  K.kutu(KOYU, 2.2, 0.35, 0.4, 0, 1.15, -0.65); K.halka(SIYAH, 0.18, 0.025, 0.5, 1.4, -0.38, 0.5); for(const x of [-0.55, 0.55]){ K.kutu(deri, 0.68, 0.26, 0.7, x, 1.16, 0.35); K.kutu(deri, 0.68, 0.62, 0.2, x, 1.45, 0.75, 0.15); K.kutu(kir, 0.2, 0.64, 0.21, x, 1.45, 0.745, 0.15); } K.kutu(deri, 2.2, 0.28, 0.65, 0, 1.15, 1.85); K.kutu(deri, 2.2, 0.55, 0.2, 0, 1.38, 2.25, 0.15); K.kutu(kir, 2.5, 0.16, 1.4, 0, 1.0, 3.1);
  iki(s => { K.kanat(P(0x15181d), [[0, 2.35, 1.9, 0.4, 0.06], [1.25, 2.3, 1.9, 0.4, 0.06]]); K.boru(KROM, [s * 1.3, 1.0, 1.5], [s * 1.15, 2.32, 2.05], 0.045, 6); K.tup(P(0x15181d), [[3.95, 0.2, 0.26, 1.15, 3, s * 0.62], [4.2, 0.3, 0.38, 1.18, 3, s * 0.62], [4.75, 0.3, 0.4, 1.18, 3, s * 0.62], [5.0, 0.22, 0.3, 1.12, 3, s * 0.62]]); K.kutu(kir, 0.61, 0.08, 0.7, s * 0.62, 1.28, 4.5); K.kutu(KOYU, 0.18, 1.1, 0.4, s * 0.62, 0.4, 4.55); K.sil(KROM, 0.05, 0.12, 0.3, s * 0.62, -0.15, 4.75, 'z', 8);
    K.boru(KROM, [s * 0.5, 1.2, -4.5], [s * 0.95, 1.16, -3.3], 0.02, 4); K.kutu(I(s > 0 ? 0x22c55e : 0xef4444), 0.06, 0.05, 0.14, s * 0.3, 1.24, -4.9); });
  K.sil(I(0xfffbe8), 0.05, 0.05, 0.08, 0, 2.46, 2.1, 'y', 8); return K.bitir(g);
}
function yolcuGemisi(){
  const g = new THREE.Group(), K = yapici(), ak = P(BEYAZ), lac = P(0x0f2a52), kir = P(0xc62828), tik = 0xc79a63;
  K.tekne((j, i) => i < 2 ? kir : i === 4 ? ak : lac, [[-15, 0.08, 4.1, -0.6, 2.4], [-13, 1.35, 3.8, -0.8, 1.6], [-10.5, 2.6, 3.45, -0.9, 0.8], [-7, 3.45, 3.1, -0.9], [0, 3.7, 2.9, -0.9], [8, 3.65, 2.9, -0.9], [11.4, 3.2, 3.0, -0.6], [12.4, 2.7, 3.1, -0.2]], tik, 0.1);
  iki(s => { for(let i = 0; i < 20; i++) K.cokgen(I(0xffe9b0), Array.from({length: 6}, (_, k) => [s * (3.42 + Math.min(0.24, (i + 1) * 0.05)), 1.55 + Math.sin(k / 6 * TAU) * 0.14, -6.4 + i * 0.85 + Math.cos(k / 6 * TAU) * 0.14]), [s, 0, 0]); });
  // katlar
  const kat = (z1, z2, w, y, bas) => { kabin(K, ak, [[z1, w - 1.2, 0.5, y + 0.62, 6], [z1 + bas, w, 0.62, y + 0.62, 9], [z2 - 0.4, w, 0.62, y + 0.62, 9], [z2, w - 0.4, 0.58, y + 0.62, 6]]); K.pencere(CAM, w + 0.012, z1 + bas + 0.1, z2 - 0.6, y + 0.36, y + 0.98, 0.1); const n = Math.floor((z2 - z1 - bas) / 0.8); for(let i = 1; i < n; i++) K.kutu2(BEYAZ, 0.04, 0.64, 0.09, w + 0.02, y + 0.67, z1 + bas + i * 0.8, 0, 0, 0, 0); K.kutu(ak, w * 2 + 0.5, 0.08, z2 - z1 - bas + 0.6, 0, y + 1.27, (z1 + bas + z2) / 2 + 0.2, 0, 0, 0, 0);
    iki(s => K.korkuluk(0xd6dbe1, Array.from({length: 7}, (_, i) => [s * (w + 0.2), y + 1.3, z1 + bas + (z2 - z1 - bas) * i / 6]), 0.32, 0.018)); };
  kat(-8.6, 10.6, 3.25, 2.85, 1.6); kat(-7.9, 9.6, 3.0, 4.15, 1.5); kat(-7.2, 8.2, 2.75, 5.45, 1.4); kat(-6.4, 3.0, 2.4, 6.75, 1.2);
  K.kutu(ak, 6.8, 0.5, 1.1, 0, 7.15, -5.4); K.on(CAM, -5.97, -3.2, 3.2, 7.05, 7.35, 0.05); K.on(CAM, -8.0, -2.2, 2.2, 4.4, 5.0, 0.1, -1, 0.2);  // kaptan köşkü
  for(const z of [4.4, 7]){ K.tup((j, i) => ak, [[z - 0.95, 0.35, 1.1, 7.9, 3], [z - 0.7, 0.75, 1.15, 7.9, 3], [z + 0.7, 0.75, 1.15, 8.0, 3], [z + 1.0, 0.35, 1.1, 8.0, 3]], 14); K.kutu(kir, 1.52, 0.9, 1.7, 0, 8.4, z, 0, 0, 0, 0.3); K.kutu(SIYAH, 1.4, 0.3, 1.55, 0, 9.02, z, 0, 0, 0, 0.25); for(const x of [-0.3, 0.3]) K.sil(0x3b4048, 0.14, 0.14, 0.4, x, 9.3, z, 'y', 8); }
  K.kutu(P(0x38bdf8), 2.2, 0.1, 2.6, 0, 8.07, 0.6); K.halka(BEYAZ, 0.1, 0.05, 0, 8.1, 0.6); K.kutu(BEYAZ, 2.6, 0.08, 3, 0, 8.05, 0.6); for(let i = 0; i < 5; i++) K.kutu2(i % 2 ? 0x38bdf8 : 0xfbbf24, 0.3, 0.1, 0.8, 1.75, 8.14, -0.8 + i * 0.6); K.sil(kir, 0.04, 0.8, 0.3, -1.6, 8.9, 2.4, 'y', 10); K.boru(BEYAZ, [-1.6, 8.05, 2.4], [-1.6, 8.9, 2.4], 0.03, 5);
  iki(s => { for(let i = 0; i < 5; i++){ const z = -4.6 + i * 2.5; K.tup((j, i_) => i_ >= 6 && i_ <= 10 ? BEYAZ : P(0xf97316), [[z - 0.95, 0.06, 0.1, 4.62, 2, s * 3.55], [z - 0.6, 0.3, 0.32, 4.6, 2, s * 3.55], [z + 0.6, 0.3, 0.32, 4.6, 2, s * 3.55], [z + 0.95, 0.06, 0.1, 4.62, 2, s * 3.55]], 12); for(const q of [-0.6, 0.6]) K.hat(0xd6dbe1, [[s * 3.1, 5.3, z + q], [s * 3.55, 5.25, z + q], [s * 3.55, 4.9, z + q]], 0.035, 4); }
    K.korkuluk(0xd6dbe1, [[s * 0.15, 4.1, -14.6], [s * 1.35, 3.82, -13], [s * 2.55, 3.48, -10.5], [s * 3.1, 3.3, -8.6]], 0.4, 0.02); });
  K.boru(BEYAZ, [0, 8.0, -3.6], [0, 11.4, -3.2], 0.12, 8, 0.05); K.kutu(BEYAZ, 1.6, 0.1, 0.16, 0, 9.6, -3.5, 0, 0.6); K.kure(ak, 0.4, 0.4, 0.4, 0.9, 8.5, -3); K.kure(ak, 0.4, 0.4, 0.4, -0.9, 8.5, -3); K.boru(0x3b3a35, [0, 11.2, -3.2], [0, 4.2, -14.6], 0.015, 3); for(let i = 1; i < 9; i++) K.kutu([0xdc2626, 0xfacc15, 0x2563eb, 0x16a34a][i % 4], 0.02, 0.24, 0.3, 0, 11.05 - i * 0.78, -3.25 - i * 1.26);
  K.kutu(0x3b4048, 0.8, 0.4, 0.7, 0, 3.85, -12); K.boru(KROM, [0, 3.1, 12.1], [0, 4.7, 12.7], 0.04, 5); K.kutu(P(0xdc2626), 0.03, 0.6, 1.0, 0, 4.4, 13.1);
  return K.bitir(g);
}

// ===== doğa: her biri tek geometri (çoğaltılarak çizilir) =====
function camAgaci(kar){
  const K = yapici(); K.sil(0x5b3d24, 0.16, 0.36, 2, 0, 0.9, 0, 'y', 6);
  const kat = 6; for(let i = 0; i < kat; i++){
    const y = 1.3 + i * 0.95, R = 2.25 * (1 - i / (kat + 0.6)), u = y + 1.7 - i * 0.07, n = 9, f = 0.82 + i * 0.06, r = new THREE.Color(kar ? 0x4c7a63 : 0x2c6a35).multiplyScalar(f).getHex(), r2 = kar ? 0xf3f8fb : new THREE.Color(0x3f8a42).multiplyScalar(f).getHex();
    const N = (k, q) => { const t = (k + i * 0.45) / n * TAU, uc = k % 1 ? 0 : 1, rr = q === 0 ? 0 : q === 1 ? R * 0.5 : R * (0.93 + 0.13 * Math.sin(k * 2.7 + i)); return [Math.cos(t) * rr, q === 0 ? u : q === 1 ? y + 0.62 : y - 0.18 + 0.14 * Math.sin(k * 1.9 + i * 2), Math.sin(t) * rr]; };
    for(let k = 0; k < n; k++){ const a = N(k, 1), b = N(k + 1, 1), o = N(k + 0.5, 2), t = N(0, 0); K.cokgen(YAP(r2), [t, a, b], [a[0], 1, a[2]]); K.cokgen(YAP(r), [a, o, b], [o[0], 1, o[2]]); const o2 = N(k + 1, 2); o2[0] *= 0.7; o2[2] *= 0.7; o2[1] += 0.12; K.cokgen(YAP(kar && k % 3 ? 0xdfeaf0 : r), [b, o, o2], [b[0], 1, b[2]]); K.cokgen(YAP(r), [b, o2, N(k + 1.5, 2)], [b[0], 1, b[2]]); }
  }
  return K.geo(0.5, true);
}
function yaprakliAgac(renk){
  const K = yapici(), c = f => new THREE.Color(renk).multiplyScalar(f).getHex(), g = 0x6a4a2d;
  K.boru(g, [0, -0.1, 0], [0.12, 1.5, 0.05], 0.34, 6, 0.24); K.boru(g, [0.12, 1.5, 0.05], [-0.05, 3, -0.05], 0.24, 6, 0.14); K.boru(g, [0.1, 1.6, 0.05], [1.0, 2.9, 0.3], 0.14, 5, 0.07); K.boru(g, [0.08, 1.8, 0], [-0.95, 2.95, -0.4], 0.13, 5, 0.06);
  K.yumak(c(1), 1.65, 0, 4.1, 0, 1); for(const [x, y, z, R, f] of [[1.3, 3.35, 0.35, 1.05, 0.95], [-1.25, 3.4, -0.45, 1.1, 0.92], [0.25, 3.3, 1.2, 1.0, 1.06], [-0.2, 3.25, -1.25, 1.0, 0.9], [0.5, 5.1, -0.3, 0.95, 1.12], [-0.7, 4.8, 0.6, 0.9, 1.08]]) K.yumak(c(f), R, x, y, z, 0);
  return K.geo(0.5, true);
}
function palmiye(){
  const K = yapici(), P_ = t => [0.9 * t * t, t * 5.4, 0.15 * Math.sin(t * 3)];
  for(let i = 0; i < 7; i++) K.boru(i % 2 ? 0x8a6a44 : 0x9d7b50, P_(i / 7), P_((i + 1) / 7), 0.25 - i * 0.012, 6, 0.19 - i * 0.012);
  const T = P_(1); for(let i = 0; i < 9; i++){
    const a = i / 9 * TAU + 0.2, up = i % 2 ? 0.5 : 0.15, N = (t, s) => { const r = t * 2.6, w = 0.36 * Math.sin(Math.min(1, t * 1.15 + 0.12) * Math.PI) * s; return [T[0] + Math.cos(a) * r - Math.sin(a) * w, T[1] + up * Math.sin(t * 2.6) * 1.5 - t * t * 1.9 - Math.abs(s) * 0.12, T[2] + Math.sin(a) * r + Math.cos(a) * w]; };
    for(let k = 0; k < 5; k++) for(const s of [-1, 1]) K.cokgen(YAP(i % 2 ? 0x4f9a3c : 0x3f8534), [N(k / 5, 0), N((k + 1) / 5, 0), N((k + 1) / 5, s), N(k / 5, s)], [0, 1, 0]);
  }
  for(let i = 0; i < 4; i++) K.kure(0x6b4423, 0.16, 0.18, 0.16, T[0] + Math.cos(i * 1.6) * 0.24, T[1] - 0.18, T[2] + Math.sin(i * 1.6) * 0.24, 6, 5);
  return K.geo(0.5, true);
}
function kaktus(){
  const K = yapici(), r = j => (i, k) => k % 2 ? 0x2f7d46 : 0x3f9857, dik = (x, z, y0, y1, R) => { const H = [[y0, R * 0.92], [(y0 + y1) / 2, R], [y1 - R * 0.6, R * 0.95], [y1 - R * 0.15, R * 0.6], [y1, R * 0.12]].map(([y, q]) => Array.from({length: 10}, (_, i) => { const t = i / 10 * TAU, v = q * (i % 2 ? 0.84 : 1); return [x + Math.cos(t) * v, y, z + Math.sin(t) * v]; })); K.or(r(0), H); };
  dik(0, 0, -0.1, 3.7, 0.42); dik(1.15, 0, 1.5, 3.0, 0.28); dik(-1.05, 0.1, 1.9, 2.95, 0.26); K.boru(0x378a4e, [0.2, 1.4, 0], [1.15, 1.62, 0], 0.24, 7); K.boru(0x378a4e, [-0.2, 1.85, 0], [-1.05, 2.0, 0.1], 0.22, 7); K.kure(0xe85d8a, 0.16, 0.12, 0.16, 0, 3.74, 0, 6, 4); K.kure(0xe85d8a, 0.11, 0.09, 0.11, 1.15, 3.03, 0, 6, 4);
  return K.geo(0.7);
}
function kaya(renk, yosun){
  const K = yapici(), tas = (R, x, y, z, sy, t) => { const g = new THREE.IcosahedronGeometry(1, 1), a = g.attributes.position.array;
    for(let i = 0; i < a.length; i += 3){ const v = 1 + 0.2 * Math.sin(a[i] * 4.3 + t) * Math.cos(a[i+2] * 3.7 + t) + 0.12 * Math.sin(a[i+1] * 6 + a[i] * 5 + t); a[i] *= v * R; a[i+1] *= v * R * sy; a[i+2] *= v * R; }
    for(let i = 0; i < a.length; i += 9){ const ux = a[i+3]-a[i], uy = a[i+4]-a[i+1], uz = a[i+5]-a[i+2], vx = a[i+6]-a[i], vy = a[i+7]-a[i+1], vz = a[i+8]-a[i+2], n = [uy*vz-uz*vy, uz*vx-ux*vz, ux*vy-uy*vx], ny = n[1] / (Math.hypot(...n) || 1), c = new THREE.Color(ny > 0.75 && yosun ? yosun : renk).multiplyScalar(0.86 + 0.2 * Math.abs(Math.sin(i * 1.7 + t))).getHex();
      K.cokgen(c, [0, 3, 6].map(k => [a[i+k] + x, a[i+k+1] + y, a[i+k+2] + z]), [a[i], a[i+1], a[i+2]]); } };
  tas(1.25, 0, 0.45, 0, 0.8, 1); tas(0.6, 1.25, 0.15, 0.5, 0.75, 4); tas(0.42, -1.0, 0.1, 0.85, 0.8, 7); return K.geo(0.93);
}
// uzaktan görünen basit hâller (15-40 üçgen)
const uzak = {
  cam(kar){ const K = yapici(); K.sil(0x5b3d24, 0.2, 0.34, 1.6, 0, 0.7, 0, 'y', 3);
    for(const [y, R, h, f] of [[1.2, 2.1, 2.9, 0.85], [3, 1.5, 2.6, 1], [4.7, 0.9, 2.3, 1.15]]) for(let i = 0; i < 6; i++){ const N = k => [Math.cos(k / 6 * TAU + y) * R, y, Math.sin(k / 6 * TAU + y) * R], a = N(i), b = N(i + 1); K.cokgen(YAP(new THREE.Color(kar ? (i % 2 ? 0xdfeaf0 : 0xa9c3ba) : i % 2 ? 0x37793c : 0x2e6c36).multiplyScalar(f).getHex()), [[0, y + h, 0], a, b], [a[0] + b[0], 1, a[2] + b[2]]); }
    return K.geo(0.5, true); },
  yaprak(renk){ const K = yapici(), c = f => new THREE.Color(renk).multiplyScalar(f).getHex(); K.sil(0x6a4a2d, 0.18, 0.32, 3, 0, 1.4, 0, 'y', 4); K.yumak(c(1), 1.95, 0.1, 4.1, 0, 0); return K.geo(0.5, true); },
  palmiye(){ const K = yapici(), T = [0.9, 5.4, 0]; K.boru(0x937048, [0, 0, 0], T, 0.24, 4, 0.12);
    for(let i = 0; i < 7; i++){ const a = i / 7 * TAU, c = Math.cos(a), z = Math.sin(a), M = s => [T[0] + c * 1.3 - z * 0.4 * s, T[1] + 0.35, z * 1.3 + c * 0.4 * s]; K.cokgen(YAP(i % 2 ? 0x4f9a3c : 0x3f8534), [T, M(1), [T[0] + c * 2.5, T[1] - 0.9, z * 2.5], M(-1)], [0, 1, 0]); }
    return K.geo(0.5, true); },
  kaktus(){ const K = yapici(); K.sil(0x378a4e, 0.3, 0.42, 3.8, 0, 1.8, 0, 'y', 5); K.sil(0x378a4e, 0.24, 0.26, 1.5, 1.15, 2.3, 0, 'y', 4); K.sil(0x378a4e, 0.22, 0.24, 1.1, -1.05, 2.4, 0.1, 'y', 4); K.kutu(0x378a4e, 2.2, 0.36, 0.34, 0, 1.75, 0, 0, 0, 0, 0); return K.geo(0.7); },
  kaya(renk, yosun){ const K = yapici(), g = new THREE.IcosahedronGeometry(1, 0), a = g.attributes.position.array; for(let i = 0; i < a.length; i += 9){ const l = [0, 3, 6].map(k => [a[i+k] * 1.2, a[i+k+1] * 0.95 + 0.42, a[i+k+2] * 1.15]), n = [a[i] + a[i+3] + a[i+6], a[i+1] + a[i+4] + a[i+7], a[i+2] + a[i+5] + a[i+8]]; K.cokgen(n[1] > 1.6 && yosun ? yosun : renk, l, n); } return K.geo(0.93); }
};
function cali(renk){ const K = yapici(), c = f => new THREE.Color(renk).multiplyScalar(f).getHex(); K.yumak(c(1), 0.62, 0, 0.42, 0, 0); K.yumak(c(1.12), 0.45, 0.5, 0.34, 0.15, 0); K.yumak(c(0.88), 0.45, -0.42, 0.32, 0.28, 0); K.yumak(c(1.05), 0.36, 0.05, 0.3, -0.5, 0); return K.geo(0.5, true); }
function ot(renk, uc_){
  const K = yapici(); for(let i = 0; i < 7; i++){ const t = i * 2.4, r = 0.1 + (i % 3) * 0.08, h = 0.55 + (i % 4) * 0.13, x = Math.cos(t) * r, z = Math.sin(t) * r, w = 0.055, dx = -Math.sin(t) * w, dz = Math.cos(t) * w, e = 0.22 + (i % 2) * 0.12, a = [x - dx, -0.05, z - dz], b = [x + dx, -0.05, z + dz], m1 = [x * 1.5 - dx * 0.8, h * 0.55, z * 1.5 - dz * 0.8], m2 = [x * 1.5 + dx * 0.8, h * 0.55, z * 1.5 + dz * 0.8], u = [x + Math.cos(t) * e, h, z + Math.sin(t) * e];
    K.cokgen(YAP(new THREE.Color(renk).multiplyScalar(0.72).getHex()), [a, b, m2, m1], [0, 1, 0]); K.cokgen(YAP(uc_ || renk), [m1, m2, u], [0, 1, 0]); } return K.geo(-1, true);
}
function cicek(renk){
  const K = yapici(); for(let i = 0; i < 4; i++){ const x = Math.cos(i * 2.1) * 0.26 * (i ? 1 : 0), z = Math.sin(i * 2.1) * 0.26 * (i ? 1 : 0), h = 0.42 + (i % 3) * 0.12; K.cokgen(YAP(0x4c8a3a), [[x - 0.015, -0.05, z], [x + 0.015, -0.05, z], [x, h, z]], [0, 0, 1]);
    for(let k = 0; k < 5; k++){ const a = k / 5 * TAU, b = a + 0.95; K.cokgen(renk, [[x, h, z], [x + Math.cos(a) * 0.11, h + 0.035, z + Math.sin(a) * 0.11], [x + Math.cos(b) * 0.11, h + 0.035, z + Math.sin(b) * 0.11]], [0, 1, 0]); } K.kure(0xfacc15, 0.035, 0.03, 0.035, x, h + 0.02, z, 5, 3); } return K.geo(0.5, true);
}
function bulut(t){
  const K = yapici(); for(let i = 0; i < 7; i++){ const x = (i - 3) * 6.2 + Math.sin(i * 3 + t) * 2, R = 7.5 - Math.abs(i - 3) * 1.35 + Math.sin(i * 2.3 + t) * 1.1; K.kure(YAP(0xffffff), R, R * 0.6, R * 0.85, x, R * 0.42, Math.cos(i * 2 + t) * 4, 10, 6); } return K.geo(0.3, true);
}

// ===== yapılar =====
function havaalani(){ // dünya konumunda
  const K = yapici(), y = 2.5, bet = 0x9aa1aa;
  K.kutu(0x3d4148, 370, 0.1, 30, 20, 2.56, 720, 0, 0, 0, 0); for(let x = -140; x < 185; x += 22) K.kutu(BEYAZ, 11, 0.02, 0.8, x, 2.62, 720, 0, 0, 0, 0);
  for(const x of [-158, 198]) for(let i = -5; i <= 5; i++) if(i) K.kutu(BEYAZ, 12, 0.02, 1.2, x, 2.62, 720 + i * 2.3, 0, 0, 0, 0); for(const z of [706.2, 733.8]) K.kutu(BEYAZ, 362, 0.02, 0.5, 20, 2.62, z, 0, 0, 0, 0); for(let x = -160; x <= 200; x += 18) for(const z of [704.4, 735.6]) K.kure(I(0xfff0b8), 0.22, 0.2, 0.22, x, 2.75, z, 6, 4);
  K.kutu(bet, 120, 0.08, 30, -90, 2.55, 752, 0, 0, 0, 0); K.kutu(bet, 14, 0.08, 6, -60, 2.55, 736, 0, 0, 0, 0); for(let x = -140; x <= -40; x += 20) K.kutu(0xfacc15, 0.35, 0.02, 20, x, 2.61, 752, 0, 0, 0, 0); K.kutu(0xfacc15, 118, 0.02, 0.35, -90, 2.61, 741, 0, 0, 0, 0);
  // kule
  const H = (y_, r) => Array.from({length: 8}, (_, i) => [-20 + Math.cos((i + 0.5) / 8 * TAU) * r, y_, 765 + Math.sin((i + 0.5) / 8 * TAU) * r]);
  K.or(BEYAZ, [H(2.4, 4.4), H(6, 3.2), H(19, 2.7), H(22.4, 4.6), H(23.4, 6)]); K.or(P(0xc62828), [H(23.4, 6.1), H(24, 6.2)]); K.or(CAM, [H(24, 5.6), H(27.4, 6.6)]); for(let i = 0; i < 8; i++){ const a = H(24, 5.65)[i], b = H(27.4, 6.65)[i]; K.boru(BEYAZ, a, b, 0.13, 5); } K.or(BEYAZ, [H(27.4, 7.1), H(28.1, 7.2), H(28.7, 4)]); K.boru(BEYAZ, [-20, 28.6, 765], [-20, 33, 765], 0.16, 6, 0.06); K.kutu(BEYAZ, 3, 0.3, 0.5, -20, 30, 765, 0, 0.5); K.kure(I(0xff3b30), 0.3, 0.3, 0.3, -20, 33.1, 765, 8, 6); for(let i = 0; i < 5; i++) K.on(CAM, 761.5 + i * 0.05, -20.6, -19.4, 6.5 + i * 2.6, 7.9 + i * 2.6, 0.1);
  // hangarlar: yuvarlak çatı
  for(const x of [30, 75]){ const N = z => Array.from({length: 13}, (_, i) => { const t = i / 12 * Math.PI; return [x + Math.cos(t) * 17, y + (i === 0 || i === 12 ? 0 : 3.2) + Math.sin(t) * 8.6, z]; }); K.or((j, i) => i % 2 ? 0xa9b2bd : 0x98a2ae, [N(756), N(776)], false, false); K.or(0x7d8792, [N(756.1), N(756)], true); K.cokgen(0x8b95a1, N(776), [0, 0, 1]);
    K.kutu(0x2c323a, 24, 8, 0.3, x, 6.5, 755.9, 0, 0, 0, 0); for(let i = 0; i < 8; i++) K.kutu(i % 2 ? 0x55606c : 0x4a5460, 2.8, 7.7, 0.16, x - 10.4 + i * 2.97, 6.4, 755.7, 0, 0, 0, 0); K.kutu(P(x < 50 ? 0x1d4ed8 : 0xc62828), 26, 0.9, 0.5, x, 11, 755.8); for(const d of [-13, 13]) K.kutu(I(0xffe9b0), 0.6, 0.3, 0.3, x + d, 9.8, 755.6); }
  // terminal: cam cephe, dalgalı saçak, sütunlar
  K.kutu(0xe9edf1, 40, 6.6, 13, 135, 5.8, 768.5); K.on(SIYAH, 761.96, 116.4, 153.6, 3, 8.4, 0.2); for(let i = 0; i < 12; i++) for(const h of [0, 1]) K.on(CAM, 761.9, 116.7 + i * 3.07, 119.6 + i * 3.07, 3.2 + h * 2.6, 5.65 + h * 2.6, 0.1);
  const S_ = z => Array.from({length: 15}, (_, i) => [113 + i * 3.14, 10 + Math.sin(i / 14 * TAU * 1.5) * 0.9 + 0.6, z]); const a = S_(758), b = S_(777); for(let i = 0; i < 14; i++){ K.cokgen(P(0x1746b5), [a[i], a[i+1], b[i+1], b[i]], [0, 1, 0]); K.cokgen(BEYAZ, [a[i], a[i+1], [a[i+1][0], a[i+1][1] - 0.7, 758], [a[i][0], a[i][1] - 0.7, 758]], [0, 0, -1]); } for(let i = 0; i < 6; i++) K.boru(BEYAZ, [116 + i * 7.6, 2.4, 759.2], [116 + i * 7.6, 10, 759.2], 0.28, 8);
  // rüzgâr tulumu, yakıt tankeri konileri, projektörler
  K.boru(BEYAZ, [-100, 2.4, 768], [-100, 9, 768], 0.12, 6); for(let i = 0; i < 4; i++) K.sil(i % 2 ? BEYAZ : 0xf97316, 0.5 - i * 0.08, 0.42 - i * 0.08, 0.9, -99.4 + i * 0.9, 8.8, 768, 'x', 8); for(const x of [-140, -60, 0, 108]){ K.boru(0x7d8792, [x, 2.4, 772], [x, 15, 772], 0.25, 6, 0.15); K.kutu(I(0xfff3cf), 2.4, 0.6, 0.2, x, 15, 771.7, 0.4); } for(let i = 0; i < 6; i++){ K.sil(0xf97316, 0.04, 0.26, 0.7, -128 + i * 3, 2.95, 762, 'y', 8); K.kutu(0xf97316, 0.6, 0.06, 0.6, -128 + i * 3, 2.62, 762); }
  return K.bitir();
}
function benzinlik(){
  const K = yapici(), kir = P(0xd61f26), ak = P(BEYAZ);
  K.kutu(0x8f959d, 11, 0.12, 8.5, 0, 0.04, 0); K.kutu(0xb9bfc7, 5, 0.22, 1.3, 0, 0.18, 0);
  K.kutu(ak, 9, 0.7, 6.6, 0, 4.35, 0, 0, 0, 0, 0.12); K.kutu(kir, 9.06, 0.34, 6.66, 0, 4.42, 0, 0, 0, 0, 0.1); K.kutu(P(0xfacc15), 9.08, 0.07, 6.68, 0, 4.2, 0, 0, 0, 0, 0); for(const x of [-2.6, 0, 2.6]) for(const z of [-1.7, 1.7]) K.kutu(I(0xfff6da), 1.1, 0.04, 0.5, x, 3.98, z);
  iki(s => { K.sil(0xe5e7eb, 0.17, 0.2, 3.9, s * 3.5, 2, 0, 'y', 10); K.kutu(kir, 0.5, 0.6, 0.5, s * 3.5, 0.5, 0); });
  for(const x of [-1.2, 1.2]){ K.kutu(kir, 0.9, 1.75, 0.6, x, 1.15, 0); K.kutu(ak, 0.92, 0.3, 0.62, x, 1.9, 0); for(const d of [-1, 1]){ K.on(SIYAH, d * 0.315, x - 0.32, x + 0.32, 1.25, 1.62, 0.04, d); K.on(I(0x7dffb0), d * 0.325, x - 0.26, x + 0.26, 1.36, 1.54, 0.02, d); K.hat(SIYAH, [[x + 0.45, 1.5, d * 0.12], [x + 0.72, 0.6, d * 0.25], [x + 0.5, 1.1, d * 0.3]], 0.03, 5); K.kutu(SIYAH, 0.12, 0.26, 0.1, x + 0.5, 1.2, d * 0.24); } }
  K.boru(GRI, [4.9, 0, -3.6], [4.9, 5.6, -3.6], 0.13, 6); K.kutu(kir, 1.9, 2.2, 0.25, 4.9, 5.2, -3.6); for(const d of [-1, 1]) for(let i = 0; i < 3; i++) K.on(i ? BEYAZ : P(0xfacc15), -3.6 + d * 0.14, 4.15, 5.65, 4.35 + i * 0.62, 4.82 + i * 0.62, 0.06, d);
  K.sil(0xf97316, 0.03, 0.2, 0.55, -4.4, 0.4, 3.2, 'y', 8); K.kutu(0x16a34a, 0.6, 0.9, 0.6, 4.2, 0.5, 2.6); return K.bitir();
}
function sandik(){
  const K = yapici(), t = 0x7c4a1e, a = P(0xf5bf2a);
  K.kutu(t, 1.4, 0.7, 1, 0, 0.38, 0); K.or(0x8d5826, [-0.7, 0.7].map(x => Array.from({length: 8}, (_, i) => { const q = i / 7 * Math.PI; return [x, 0.74 + Math.sin(q) * 0.36, Math.cos(q) * 0.5]; })));
  for(const x of [-0.5, 0.5]){ K.kutu(a, 0.12, 0.74, 1.05, x, 0.38, 0, 0, 0, 0, 0); K.or(a, [x - 0.06, x + 0.06].map(v => Array.from({length: 8}, (_, i) => { const q = i / 7 * Math.PI; return [v, 0.74 + Math.sin(q) * 0.385, Math.cos(q) * 0.525]; }))); }
  K.kutu(a, 0.26, 0.3, 0.08, 0, 0.72, -0.53); K.kutu(a, 1.46, 0.07, 1.06, 0, 0.72, 0, 0, 0, 0, 0); return K.bitir();
}
function direk(){
  const K = yapici(), t = 0x5c4630; K.sil(t, 0.12, 0.2, 7.4, 0, 3.5, 0, 'y', 7); K.kutu(t, 2.2, 0.16, 0.14, 0, 6.6, 0.12); K.boru(t, [-0.7, 6.55, 0.1], [0, 5.9, 0.1], 0.04, 4); K.boru(t, [0.7, 6.55, 0.1], [0, 5.9, 0.1], 0.04, 4);
  for(const x of [-0.95, 0.95]) K.sil(0xe8eef2, 0.06, 0.09, 0.2, x, 6.78, 0.12, 'y', 6); return K.geo();
}
function iskele(boy){ // z boyunca; -z kara tarafı
  const K = yapici(), n = Math.floor((boy - 8) / 0.55), T = [0xa87d4c, 0x9b7142, 0xb38a59, 0x8f683d];
  for(let i = 0; i < n; i++) K.kutu(T[(i * 7 + (i >> 2)) % 4], 5, 0.14, 0.48, 0, 1.22, -boy / 2 + 0.3 + i * 0.55, 0, (i % 5 - 2) * 0.006, 0, 0); K.kutu2(0x6b4c2c, 0.24, 0.3, boy - 8, 2.2, 1.0, -4, 0, 0, 0, 0);
  for(let z = -boy / 2 + 3; z < boy / 2 - 8; z += 6) iki(s => { K.sil(0x5c4630, 0.24, 0.27, 5.4, s * 2.45, -0.5, z, 'y', 8); K.sil(BEYAZ, 0.25, 0.25, 0.12, s * 2.45, 2.2, z, 'y', 8); K.halka(0xd9c48f, 0.28, 0.05, s * 2.45, 1.7, z, Math.PI / 2, 0, 4, 10); K.boru(0x5c4630, [s * 2.45, 0.2, z], [s * -2.2, -1.2, z], 0.07, 4); });
  iki(s => { for(let z = -boy / 2 + 3; z < boy / 2 - 14; z += 6) K.hat(0xd9c48f, [[s * 2.45, 2.0, z], [s * 2.45, 1.72, z + 3], [s * 2.45, 2.0, z + 6]], 0.03, 4); }); K.boru(0x374151, [-2.3, 1.2, -boy / 2 + 2], [-2.3, 5.6, -boy / 2 + 2], 0.12, 6); K.kutu(P(0x1746b5), 0.14, 1.5, 2.3, -2.3, 5.0, -boy / 2 + 3.2); K.kutu(BEYAZ, 0.17, 0.12, 2.0, -2.3, 5.5, -boy / 2 + 3.2);
  K.boru(0x374151, [2.3, 1.2, boy / 2 - 9], [2.3, 5, boy / 2 - 9], 0.08, 6); K.kure(I(0xffedb0), 0.24, 0.24, 0.24, 2.3, 5.1, boy / 2 - 9, 8, 6); K.kutu(0x8b6a3f, 0.9, 0.8, 0.9, 1.6, 1.7, -boy / 2 + 5, 0, 0.3); K.kutu(0x9b7748, 0.8, 0.7, 0.8, 1.7, 1.65, -boy / 2 + 6.2, 0, -0.2); K.sil(0x2563eb, 0.34, 0.34, 0.9, 1.7, 1.75, -boy / 2 + 7.4);
  return K.bitir();
}
return {MAT, yapici, P, I, kamyon, romork, dorse, polisEki, zirhli, karavan, ambulans, itfaiye, formula, otobus, jip,
  pervaneliUcak, ciftKanatli, yolcuUcagi, ozelJet, savasJeti, helikopter, yat, balikci, yelkenli, surat, yolcuGemisi,
  camAgaci, yaprakliAgac, palmiye, kaktus, kaya, cali, ot, cicek, bulut, havaalani, benzinlik, iskele, sandik, direk, uzak};
})();
