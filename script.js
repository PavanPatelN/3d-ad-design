// === 3D AD DESIGN — Realistic Light, Natural Texture Tone, Studio-Quality ===
const ads = [
  { src: "colaa.png", url: "https://www.coca-cola.com" },
  { src: "pep.png", url: "https://www.pepsi.com" },
  { src: "ice_hd.png", url: "https://www.benjerry.com" },
  { src: "quddle.png", url: "https://quddle.ai" }
];

let currentAd = 0;
let adPlaying = false;
let adsInScene = [];

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1000);
camera.position.z = 6;

// === Renderer with proper tone mapping & color correction ===
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9; // slightly darken for realism
renderer.setClearColor(0x000000, 0);
document.body.appendChild(renderer.domElement);

// === Balanced Realistic Lighting ===
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6); // soft fill light
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 1.0); // main sunlight
keyLight.position.set(3, 4, 5);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xffffff, 0.4); // rim highlight for edge realism
rimLight.position.set(-3, 2, -5);
scene.add(rimLight);

// === Background Video ===
const video = document.createElement("video");
video.src = "bg_new.mp4";
video.loop = true;
video.muted = true;
video.autoplay = true;
video.playsInline = true;
video.crossOrigin = "anonymous";
video.preload = "auto";
video.play().catch(() => console.warn("Autoplay blocked"));

const videoTex = new THREE.VideoTexture(video);
videoTex.encoding = THREE.sRGBEncoding;
videoTex.minFilter = THREE.LinearFilter;
videoTex.magFilter = THREE.LinearFilter;

const videoPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(16, 9),
  new THREE.MeshBasicMaterial({ map: videoTex })
);
videoPlane.position.z = -3.5;
scene.add(videoPlane);

// === Fit video to screen ===
function resizeVideoPlane() {
  const wAspect = innerWidth / innerHeight;
  const vAspect = 16 / 9;
  if (wAspect > vAspect) videoPlane.scale.set(wAspect / vAspect, 1, 1);
  else videoPlane.scale.set(1, vAspect / wAspect, 1);
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = wAspect;
  camera.updateProjectionMatrix();
}
resizeVideoPlane();
window.addEventListener("resize", resizeVideoPlane);

// === Easing ===
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

// === Create and Animate Ads ===
function createAd(ad, callback) {
  const loader = new THREE.TextureLoader();
  loader.load(ad.src, tex => {
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    tex.minFilter = THREE.LinearMipMapLinearFilter;
    tex.magFilter = THREE.LinearFilter;

    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      roughness: 0.6, // makes it softer
      metalness: 0.0, // removes metallic shine
      side: THREE.DoubleSide,
      toneMapped: true
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.0), mat);
    mesh.userData.url = ad.url;

    // Placement
    mesh.position.set(-3.0, 2.2, -3.5);
    mesh.scale.set(0.1, 0.1, 1);
    scene.add(mesh);
    adsInScene.push(mesh);

    let frame = 0;
    const total = 120;

    function animateAd() {
      frame++;
      const t = frame / total;
      const eased = easeOutCubic(Math.min(t * 2, 1));

      // Entry (quick zoom & slight rotation)
      if (t <= 0.15) {
        const p = t / 0.15;
        mesh.position.z = -3.5 + 1.1 * eased;
        mesh.scale.set(0.1 + 1.0 * eased, 0.1 + 1.0 * eased, 1);
        mesh.rotation.y += 0.25;
        mesh.rotation.x += 0.1;
      }
      // Dance hover
      else if (t > 0.15 && t <= 0.75) {
        mesh.position.z = -2.3 + Math.sin(frame * 0.25) * 0.05;
        mesh.rotation.x = Math.sin(frame * 0.18) * 0.1;
        mesh.rotation.y = Math.sin(frame * 0.16) * 0.25;
        mesh.scale.set(1.1 + Math.sin(frame * 0.1) * 0.04, 1.1 + Math.sin(frame * 0.12) * 0.04, 1);
      }
      // Exit (fade & retreat)
      else if (t > 0.75 && t <= 1) {
        const p = (t - 0.75) / 0.25;
        mesh.position.z = -2.3 - 1.2 * p;
        mesh.scale.set(1.1 - 0.5 * p, 1.1 - 0.5 * p, 1);
        mesh.rotation.y += 0.25;
        mesh.material.opacity = 1 - p * 0.9;
      }

      if (t >= 1) {
        scene.remove(mesh);
        adsInScene = adsInScene.filter(m => m !== mesh);
        if (callback) callback();
        return;
      }

      requestAnimationFrame(animateAd);
    }

    animateAd();
  });
}

// === Clickable Ads ===
window.addEventListener("click", e => {
  const mouse = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(adsInScene);
  if (hits.length > 0) {
    const url = hits[0].object.userData.url;
    if (url) window.open(url, "_blank");
  }
});

// === Sequential Display ===
function playNextAd() {
  if (adPlaying) return;
  adPlaying = true;

  const ad = ads[currentAd];
  createAd(ad, () => {
    adPlaying = false;
    currentAd = (currentAd + 1) % ads.length;
    setTimeout(playNextAd, 300);
  });
}
setTimeout(playNextAd, 1000);

// === Render Loop ===
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();
