/* ==========================================================================
   ReChoice - js/core/renderer.js
   Khởi tạo Three.js Renderer, Camera, Chiếu sáng, Shader Hậu kỳ & Vật liệu
   ========================================================================== */
'use strict';

const canvas = $('c');
const isMobileRenderer = (typeof isMobileUA !== 'undefined' && isMobileUA) || (typeof isTouch !== 'undefined' && isTouch);
const useAntialias = isMobileRenderer
  ? true
  : ((typeof isIGPU !== 'undefined' ? !isIGPU : true) && (typeof Q !== 'undefined' ? Q.pr > 1.2 : false));
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: useAntialias,
  powerPreference: 'high-performance',
  precision: isMobileRenderer ? 'highp' : ((typeof isIGPU !== 'undefined' && isIGPU) ? 'mediump' : 'highp')
});
const initPR = typeof getTargetPixelRatio === 'function'
  ? getTargetPixelRatio(Q)
  : Math.min(typeof devicePixelRatio !== 'undefined' ? devicePixelRatio : 1, Q.pr);
renderer.setPixelRatio(initPR);
if (typeof THREE.ACESFilmicToneMapping !== 'undefined') {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
}
if (renderer.shadowMap) {
  renderer.shadowMap.enabled = !!(Q && Q.shadows);
  // Trên Mobile: dùng PCFShadowMap (1-tap nhanh gấp đôi PCFSoftShadowMap 9-tap) & cập nhật 30Hz trong GameEngine
  renderer.shadowMap.type = isMobileRenderer ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  if (isMobileRenderer) {
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
  }
}

const scene = new THREE.Scene();
const BG = 0x07030f;
scene.background = new THREE.Color(BG);
scene.fog = new THREE.FogExp2(BG, 0.0105);

const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
const hemiLight = new THREE.HemisphereLight(0xc4b0ff, 0x1a0830, 0.55);
scene.add(hemiLight);

const sun = new THREE.DirectionalLight(0xffe2c8, 0.78);
sun.position.set(16, 28, 14);
sun.castShadow = !!(Q && Q.shadows);
if (sun.shadow) {
  const smSize = isMobileRenderer ? 512 : 1024;
  sun.shadow.mapSize.set(smSize, smSize);
  sun.shadow.camera.left = -44;
  sun.shadow.camera.right = 44;
  sun.shadow.camera.top = 44;
  sun.shadow.camera.bottom = -44;
  sun.shadow.camera.near = 6;
  sun.shadow.camera.far = 115;
  sun.shadow.bias = -0.0012;
}
scene.add(sun);

const rim = new THREE.DirectionalLight(0x6fd8ff, 0.35);
rim.position.set(-18, 12, -20);
rim.visible = !!(Q && Q.rimLight !== false);
scene.add(rim);

let composer = null, bloomPass = null, postPass = null;
const POST = {
  uniforms: { tDiffuse: { value: null }, uCA: { value: 0 }, uT: { value: 0 }, uHurt: { value: 0 }, uSat: { value: 1 }, uMobile: { value: isMobileRenderer ? 1.0 : 0.0 } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uCA,uT,uHurt,uSat,uMobile;varying vec2 vUv;
  void main(){
    vec2 d=vUv-.5; float r2=dot(d,d);
    float baseCA=mix(.0025, 0.0, uMobile);
    float dynCA=mix(.02, .009, uMobile);
    vec2 off=d*(baseCA+uCA*dynCA)*(.4+r2*3.);
    vec3 c=vec3(texture2D(tDiffuse,vUv+off).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-off).b);
    float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,uSat);
    float vig=smoothstep(.95,.25,length(d)*1.3);
    c*=mix(.5,1.,vig);
    c+=vec3(.5,.02,.12)*uHurt*(1.-vig)*.9;
    float n=fract(sin(dot(vUv*vec2(1234.5,4321.7)+uT,vec2(12.9898,78.233)))*43758.5453);
    c+=(n-.5)*mix(.03, .007, uMobile);
    gl_FragColor=vec4(c,1.);
  }`
};

try {
  if (THREE.EffectComposer && THREE.UnrealBloomPass && THREE.RenderPass) {
    composer = new THREE.EffectComposer(renderer);
    if (typeof composer.setPixelRatio === 'function') composer.setPixelRatio(initPR);
    composer.addPass(new THREE.RenderPass(scene, cam));
    bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(512, 512), 0.34, 0.34, 0.84);
    composer.addPass(bloomPass);
    if (THREE.ShaderPass) {
      postPass = new THREE.ShaderPass(POST);
      composer.addPass(postPass);
    }
  }
} catch (e) {
  composer = null;
}

/* ---------- Textures sinh bằng code ---------- */
function canvasTex(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  return new THREE.CanvasTexture(c);
}

const glowTex = canvasTex(128, (g, s) => {
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.18, 'rgba(255,255,255,.75)');
  r.addColorStop(0.45, 'rgba(255,255,255,.22)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, s, s);
});

const ringTex = canvasTex(256, (g, s) => {
  const r = g.createRadialGradient(s / 2, s / 2, s * 0.30, s / 2, s / 2, s / 2);
  r.addColorStop(0, 'rgba(255,255,255,0)');
  r.addColorStop(0.72, 'rgba(255,255,255,.15)');
  r.addColorStop(0.86, 'rgba(255,255,255,1)');
  r.addColorStop(0.93, 'rgba(255,255,255,.35)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, s, s);
});

const darkHaloTex = canvasTex(128, (g, s) => {
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  r.addColorStop(0, 'rgba(6,2,14,0.94)');
  r.addColorStop(0.50, 'rgba(6,2,14,0.78)');
  r.addColorStop(0.78, 'rgba(6,2,14,0.28)');
  r.addColorStop(1, 'rgba(6,2,14,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, s, s);
});
const darkHaloMats = new Map();
function darkHalo(size, op = 0.78) {
  let m = darkHaloMats.get(op);
  if (!m) {
    m = new THREE.SpriteMaterial({ map: darkHaloTex, color: 0xffffff, transparent: true, opacity: op, blending: THREE.NormalBlending, depthWrite: false });
    darkHaloMats.set(op, m);
  }
  const s = new THREE.Sprite(m);
  s.scale.setScalar(size);
  s.renderOrder = 2;
  return s;
}

const spriteMats = new Map();
function glowMatS(col, op = 1) {
  const k = col + '|' + op;
  let m = spriteMats.get(k);
  if (!m) {
    m = new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
    spriteMats.set(k, m);
  }
  return m;
}

function glow(col, size, op = 1, own) {
  const s = new THREE.Sprite(own
    ? new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })
    : glowMatS(col, op));
  s.scale.setScalar(size);
  return s;
}

const basicGlow = (col, op = 1) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });

function fresnelMat(col, power = 2.2, op = 0.8) {
  return new THREE.ShaderMaterial({
    uniforms: { uC: { value: new THREE.Color(col) }, uO: { value: op } },
    vertexShader: `varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform vec3 uC;uniform float uO;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(vN,vV)),${power.toFixed(2)});gl_FragColor=vec4(uC*(f*1.5+.04),(f+.03)*uO);}`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
  });
}

const emptyLineGroup = new THREE.Group();
emptyLineGroup.visible = false;

const edgeCache = new Map();
const edgeMats = new Map();
function edgeLines(geo, col, op = 0.9) {
  if (typeof Q !== 'undefined' && !Q.edgeLines) {
    return emptyLineGroup.clone();
  }
  let eg = edgeCache.get(geo.uuid);
  if (!eg) { eg = new THREE.EdgesGeometry(geo, 24); edgeCache.set(geo.uuid, eg); }
  const k = new THREE.Color(col).getHexString() + '|' + op;
  let mt = edgeMats.get(k);
  if (!mt) { mt = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op }); edgeMats.set(k, mt); }
  return new THREE.LineSegments(eg, mt);
}

function syncMobileViewportVars() {
  if (typeof document === 'undefined' || !document.documentElement) return;
  const isMob = (typeof isMobileUA !== 'undefined' && isMobileUA) || (typeof isTouch !== 'undefined' && isTouch);
  if (!isMob) return;
  const rootStyle = document.documentElement.style;
  const vv = (typeof window !== 'undefined' && window.visualViewport) ? window.visualViewport : null;
  const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
  if (document.body && document.body.classList) {
    document.body.classList.toggle('is-fs', isFs);
  }
  const vTop = vv ? Math.max(0, Math.round(vv.offsetTop || 0)) : 0;
  // Tính chính xác phần đáy bị thanh tab/địa chỉ trình duyệt che khi chưa toàn màn hình
  const layoutH = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 0;
  const vvBotGap = vv ? Math.max(0, Math.round(layoutH - ((vv.offsetTop || 0) + vv.height))) : 0;
  const nonFsPad = isFs ? 0 : 18;
  const vBot = vvBotGap + nonFsPad;
  rootStyle.setProperty('--vtop', vTop + 'px');
  rootStyle.setProperty('--vbot', vBot + 'px');
}

function resize() {
  const vv = (typeof window !== 'undefined' && window.visualViewport) ? window.visualViewport : null;
  const isMob = (typeof isMobileUA !== 'undefined' && isMobileUA) || (typeof isTouch !== 'undefined' && isTouch);
  if (isMob && typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    window.scrollTo(0, 0);
  }
  syncMobileViewportVars();
  // Dùng innerWidth/innerHeight (đồng bộ 1:1 với hệ tọa độ clientX/clientY & position:fixed hit-test khi vào Fullscreen)
  const w = Math.max(1, Math.round(innerWidth || (vv ? vv.width : 1)));
  const h = Math.max(1, Math.round(innerHeight || (vv ? vv.height : 1)));
  const pr = renderer.getPixelRatio();
  renderer.setSize(w, h, false);
  if (composer) {
    if (typeof composer.setPixelRatio === 'function') composer.setPixelRatio(pr);
    composer.setSize(w, h);
    if (bloomPass && typeof bloomPass.setSize === 'function') {
      // Trên Mobile: chạy Bloom ở 0.45x giảm ~80% tải băng thông GPU mà quầng sáng mềm nhìn gần như y hệt!
      const bScale = isMob ? 0.45 : 1.0;
      bloomPass.setSize(Math.max(1, Math.round(w * pr * bScale)), Math.max(1, Math.round(h * pr * bScale)));
    }
  }
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  const px = h * pr / (2 * Math.tan(cam.fov * Math.PI / 360));
  if (typeof pMat !== 'undefined') pMat.uniforms.uS.value = px;
  if (typeof dustMat !== 'undefined') dustMat.uniforms.uS.value = px;
}

function scheduleViewportSync() {
  resize();
  setTimeout(resize, 100);
  setTimeout(resize, 280);
  setTimeout(resize, 500);
}

addEventListener('resize', resize);
addEventListener('orientationchange', scheduleViewportSync);
if (typeof window !== 'undefined' && window.visualViewport) {
  window.visualViewport.addEventListener('resize', resize);
  window.visualViewport.addEventListener('scroll', syncMobileViewportVars);
}
