// === 3D AD DESIGN — Final Enhanced Version ===

const ads = [
  { src: "colaa.png", url: "https://www.coca-cola.com" },
  { src: "pep.png", url: "https://www.pepsi.com" },
  { src: "ice_hd.png", url: "https://www.benjerry.com" },
  { src: "quddle.png", url: "https://quddle.ai" }
];

let currentAd = 0;
let adPlaying = false;
let adsInScene = [];

// === Basic Three.js Setup ===
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9;
document.body.appendChild(renderer.domElement);

// === Lighting ===
const ambient = new THREE.AmbientLight(0xffffff, 0.9);
scene.add(ambient);
const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
keyLight.position.set(2, 3, 5);
scene.add(keyLight);

// === Background Video ===
const video = document.createElement("video");
video.src = "bgg_new.mp4";
video.loop = true;
video.muted = true;
video.playsInline = true;
video.autoplay = true;
video.preload = "auto";
video.crossOrigin = "anonymous";

video.addEventListener("canplay", () => video.play());
video.play().catch(() => {
  console.warn("Autoplay blocked. Waiting for click...");
  document.body.addEventListener("click", () => video.play(), { once: true });
});

const videoTexture = new THREE.VideoTexture(video);
videoTexture.minFilter = THREE.LinearFilter;
videoTexture.magFilter = THREE.LinearFilter;
videoTexture.encoding = THREE.sRGBEncoding;

const videoGeometry = new THREE.PlaneGeometry(18, 10.5); // enlarged video size
const videoMaterial = new THREE.MeshBasicMaterial({ map: videoTexture });
const videoMesh = new THREE.Mesh(videoGeometry, videoMaterial);
videoMesh.position.z = -10;
scene.add(videoMesh);

// === Responsive Fullscreen Video ===
function fitVideoToScreen() {
  const aspect = window.innerWidth / window.innerHeight;
  const videoAspect = 16 / 9;
  if (aspect > videoAspect) {
    videoMesh.scale.set(aspect / videoAspect, 1.1, 1);
  } else {
    videoMesh.scale.set(1.1, videoAspect / aspect, 1);
  }
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
}
fitVideoToScreen();
window.addEventListener("resize", fitVideoToScreen);

// === Create and Animate Ads ===
function createAd(ad, callback) {
  const loader = new THREE.TextureLoader();
  loader.load(ad.src, texture => {
    texture.encoding = THREE.sRGBEncoding;
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      transparent: true,
      roughness: 0.3,
      metalness: 0.0,
      side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), material);
    mesh.userData.url = ad.url;
    mesh.position.set(-3, 2.3, -3);
    mesh.scale.set(0.1, 0.1, 1);
    scene.add(mesh);
    adsInScene.push(mesh);

    let frame = 0;
    const totalFrames = 90; // faster motion (was 150)

    function animateAd() {
      frame++;
      const t = frame / totalFrames;

      // Entry — quick curve zoom & spin
      if (t < 0.25) {
        const p = t / 0.25;
        mesh.position.x = -3 + 1.5 * p;
        mesh.position.y = 2.3 - 1.0 * p;
        mesh.position.z = -3 + 1.2 * p;
        mesh.scale.set(0.1 + 0.9 * p, 0.1 + 0.9 * p, 1);
        mesh.rotation.y = 2 * Math.PI * p;
      }
      // Dancing hover
      else if (t < 0.65) {
        mesh.rotation.x = Math.sin(frame * 0.25) * 0.25;
        mesh.rotation.y = Math.sin(frame * 0.2) * 0.35;
        mesh.position.z = -2.2 + Math.sin(frame * 0.2) * 0.05;
      }
      // Exit — quick fade-out zoom back
      else {
        const p = (t - 0.65) / 0.35;
        mesh.scale.set(1 - 0.7 * p, 1 - 0.7 * p, 1);
        mesh.material.opacity = 1 - p;
        mesh.position.x = -1.5 - 1.2 * p;
        mesh.position.y = 1.3 + 1.5 * p;
        mesh.position.z = -3 - 1.5 * p;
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

// === Click Interaction ===
window.addEventListener("click", event => {
  const mouse = new THREE.Vector2(
    (event.clientX / window.innerWidth) * 2 - 1,
    -(event.clientY / window.innerHeight) * 2 + 1
  );
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(adsInScene);
  if (hits.length > 0) {
    const url = hits[0].object.userData.url;
    if (url) window.open(url, "_blank");
  }
});

// === Sequential Ad Display ===
function playNextAd() {
  if (adPlaying) return;
  adPlaying = true;

  const ad = ads[currentAd];
  createAd(ad, () => {
    adPlaying = false;
    currentAd = (currentAd + 1) % ads.length;
    setTimeout(playNextAd, 400);
  });
}
setTimeout(playNextAd, 1000);

// === Render Loop ===
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();
