// === Kamera ===
const video = document.getElementById("webcam");
navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => video.srcObject = stream)
  .catch(err => console.error("Camera error:", err));

const canvasElement = document.getElementById('output');
const canvasCtx = canvasElement.getContext('2d');

// === Mediapipe Hands ===
const hands = new Hands({
  locateFile: (file) => `./libs/${file}`
});
hands.setOptions({
  maxNumHands: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.7
});

hands.onResults(results => {
  canvasCtx.save();
  canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
  canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

  if (results.multiHandLandmarks) {
    for (const landmarks of results.multiHandLandmarks) {
      drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, {color: '#00FF00', lineWidth: 2});
      drawLandmarks(canvasCtx, landmarks, {color: '#FF0000', lineWidth: 1});
    }
  }
  canvasCtx.restore();
});

const camera = new Camera(video, {
  onFrame: async () => {
    await hands.send({ image: video });
  },
  width: 320,
  height: 240
});
camera.start();

// === Three.js sahası ===
const scene = new THREE.Scene();
const camera3D = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('three-canvas') });
renderer.setSize(window.innerWidth, window.innerHeight);

// Basit zemin (saha yerine yeşil düzlem)
const geometry = new THREE.PlaneGeometry(10, 7);
const material = new THREE.MeshBasicMaterial({ color: 0x228B22 });
const field = new THREE.Mesh(geometry, material);
field.rotation.x = -Math.PI / 2;
scene.add(field);

camera3D.position.set(0, 5, 10);
camera3D.lookAt(0, 0, 0);

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera3D);
}
animate();
