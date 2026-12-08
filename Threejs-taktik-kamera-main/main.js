// Basit Galatasaray AR Sahası
let video, canvas, ctx, scene, camera, renderer;
let players = [];
let selectedPlayer = null;
let selectedPlayerType = null;
let handPosition = { x: 0.5, y: 0.5 };
let isPinchActive = false;
let hands;

// Basit başlatma
async function init() {
    console.log('Basit sistem başlatılıyor...');
    
    video = document.getElementById('webcam');
    canvas = document.getElementById('canvas');
    ctx = canvas.getContext('2d');
    
    // Loading gizle
    document.getElementById('loading').style.display = 'none';
    
    // Three.js başlat
    initThree();
    
    // Oyuncu seçimini kur
    setupPlayerSelection();
    
    // Kamerayı başlat
    try {
        await startCamera();
        await setupMediaPipe();
    } catch (error) {
        console.log('Kamera başarısız, sadece mouse kontrolü');
        setupMouseControl();
    }
    
    console.log('Sistem hazır - oyuncu seç ve mouse/el ile taşı');
}

// Kamera başlatma - basit
async function startCamera() {
    const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }
    });
    
    video.srcObject = stream;
    
    return new Promise(resolve => {
        video.onloadedmetadata = () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            document.getElementById('camera-status').className = 'status-dot status-active';
            document.getElementById('camera-text').textContent = 'Aktif';
            resolve();
        };
    });
}

// MediaPipe basit kurulum
async function setupMediaPipe() {
    if (typeof Hands === 'undefined') {
        throw new Error('MediaPipe yüklenemedi');
    }
    
    hands = new Hands({
        locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });
    
    hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.7
    });
    
    hands.onResults(onHandResults);
    
    // Kamera döngüsü
    async function sendFrame() {
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
            await hands.send({ image: video });
        }
        requestAnimationFrame(sendFrame);
    }
    
    sendFrame();
    
    document.getElementById('hands-status').className = 'status-dot status-active';
    document.getElementById('hands-text').textContent = 'Aktif';
}

// El sonuçları işleme - basit
function onHandResults(results) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        
        // Sadece işaret parmağını çiz
        const indexFinger = landmarks[8];
        ctx.beginPath();
        ctx.arc(
            indexFinger.x * canvas.width,
            indexFinger.y * canvas.height,
            15, 0, 2 * Math.PI
        );
        ctx.fillStyle = 'rgba(0, 255, 0, 0.8)';
        ctx.fill();
        
        // El pozisyonunu güncelle
        handPosition.x = indexFinger.x;
        handPosition.y = indexFinger.y;
        
        // Basit pinch kontrolü
        const thumb = landmarks[4];
        const distance = Math.sqrt(
            Math.pow(thumb.x - indexFinger.x, 2) + 
            Math.pow(thumb.y - indexFinger.y, 2)
        );
        
        isPinchActive = distance < 0.08;
        
        // Pinch durumu göster
        if (isPinchActive) {
            ctx.strokeStyle = 'red';
            ctx.lineWidth = 3;
            ctx.stroke();
            document.getElementById('gesture-info').textContent = 'PINCH AKTIF';
        } else {
            document.getElementById('gesture-info').textContent = 'EL AÇIK';
        }
        
        // Oyuncu kontrolü
        handlePlayerMovement();
        
    } else {
        document.getElementById('gesture-info').textContent = 'EL YOK';
        isPinchActive = false;
        selectedPlayer = null;
    }
}

// Mouse kontrolü (yedek)
function setupMouseControl() {
    let isMouseDown = false;
    
    canvas.addEventListener('mousedown', () => {
        isMouseDown = true;
        isPinchActive = true;
        document.getElementById('gesture-info').textContent = 'MOUSE AKTIF';
    });
    
    canvas.addEventListener('mouseup', () => {
        isMouseDown = false;
        isPinchActive = false;
        selectedPlayer = null;
        document.getElementById('gesture-info').textContent = 'MOUSE SERBEST';
    });
    
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        handPosition.x = (e.clientX - rect.left) / rect.width;
        handPosition.y = (e.clientY - rect.top) / rect.height;
        
        if (isMouseDown) {
            handlePlayerMovement();
        }
    });
    
    document.getElementById('instructions').innerHTML = `
        <h3>GALATASARAY</h3>
        <p><strong>MOUSE MOD:</strong></p>
        <p>1. Oyuncu seç</p>
        <p>2. Mouse bas ve sürükle</p>
        <p>3. Bırak</p>
    `;
}

// Oyuncu hareket kontrolü - basit
function handlePlayerMovement() {
    if (!selectedPlayerType) return;
    
    const position3D = get3DCoords(handPosition.x, handPosition.y);
    
    if (isPinchActive) {
        // Mevcut oyuncuyu bul veya oluştur
        if (!selectedPlayer) {
            selectedPlayer = players.find(p => 
                p.data.name === selectedPlayerType.name && 
                p.data.number === selectedPlayerType.number
            );
            
            if (!selectedPlayer) {
                selectedPlayer = createPlayer(selectedPlayerType, position3D);
            }
        }
        
        // Oyuncuyu hareket ettir
        if (selectedPlayer) {
            selectedPlayer.mesh.position.copy(position3D);
        }
    } else {
        selectedPlayer = null;
    }
}

// Three.js kurulum - basit
function initThree() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 8, 10);
    camera.lookAt(0, 0, 0);
    
    renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    document.getElementById('three-canvas').appendChild(renderer.domElement);
    
    const light = new THREE.AmbientLight(0xffffff, 1);
    scene.add(light);
    
    createField();
    animate();
}

// Basit saha
function createField() {
    const fieldGeometry = new THREE.PlaneGeometry(10, 7);
    const fieldMaterial = new THREE.MeshBasicMaterial({ 
        color: 0x228B22, 
        transparent: true, 
        opacity: 0.3 
    });
    const field = new THREE.Mesh(fieldGeometry, fieldMaterial);
    field.rotation.x = -Math.PI / 2;
    scene.add(field);
    
    // Basit çizgiler
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0xffffff });
    const points = [
        new THREE.Vector3(-5, 0.01, -3.5),
        new THREE.Vector3(5, 0.01, -3.5),
        new THREE.Vector3(5, 0.01, 3.5),
        new THREE.Vector3(-5, 0.01, 3.5),
        new THREE.Vector3(-5, 0.01, -3.5)
    ];
    const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(lineGeometry, lineMaterial);
    scene.add(line);
}

// Basit oyuncu
function createPlayer(playerData, position) {
    const group = new THREE.Group();
    
    // Gövde
    const bodyGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.6, 8);
    const bodyMaterial = new THREE.MeshBasicMaterial({ color: 0xFF4500 });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.3;
    group.add(body);
    
    // Numara
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 64;
    canvas.height = 64;
    context.fillStyle = 'white';
    context.fillRect(0, 0, 64, 64);
    context.fillStyle = 'red';
    context.font = 'bold 32px Arial';
    context.textAlign = 'center';
    context.fillText(playerData.number.toString(), 32, 45);
    
    const texture = new THREE.CanvasTexture(canvas);
    const numberMaterial = new THREE.MeshBasicMaterial({ map: texture });
    const numberGeometry = new THREE.PlaneGeometry(0.5, 0.5);
    const numberMesh = new THREE.Mesh(numberGeometry, numberMaterial);
    numberMesh.position.y = 0.8;
    group.add(numberMesh);
    
    group.position.copy(position);
    scene.add(group);
    
    const player = {
        mesh: group,
        data: playerData
    };
    
    players.push(player);
    console.log('Oyuncu oluşturuldu:', playerData.name);
    return player;
}

// Animasyon
function animate() {
    requestAnimationFrame(animate);
    
    players.forEach(player => {
        if (player !== selectedPlayer) {
            player.mesh.rotation.y += 0.01;
        }
        
        // Numarayı kameraya döndür
        const numberMesh = player.mesh.children[1];
        if (numberMesh) {
            numberMesh.lookAt(camera.position);
        }
    });
    
    renderer.render(scene, camera);
}

// Koordinat dönüşümü
function get3DCoords(normX, normY) {
    const x = (normX - 0.5) * 10;
    const z = (0.5 - normY) * 7;
    return new THREE.Vector3(x, 0, z);
}

// Oyuncu seçimi
function setupPlayerSelection() {
    document.querySelectorAll('.player-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.player-item').forEach(i => {
                i.classList.remove('selected');
            });
            
            item.classList.add('selected');
            selectedPlayerType = {
                name: item.dataset.name,
                number: parseInt(item.dataset.number),
                position: item.dataset.position
            };
            
            console.log('Seçildi:', selectedPlayerType.name);
        });
    });
}

// Klavye kısayolları
document.addEventListener('keydown', (e) => {
    switch(e.key.toLowerCase()) {
        case 'c':
            players.forEach(player => scene.remove(player.mesh));
            players = [];
            console.log('Saha temizlendi');
            break;
        case 'f':
            createFormation();
            break;
    }
});

// Basit formasyonu
function createFormation() {
    const formation = [
        { name: 'GÜNAY', x: 0, z: -3 },
        { name: 'BOEY', x: 2, z: -1.5 },
        { name: 'DAVINSON', x: 0.5, z: -2 },
        { name: 'ABDÜLKERİM', x: -0.5, z: -2 },
        { name: 'JAKOBS', x: -2, z: -1.5 },
        { name: 'TORREIRA', x: 0, z: -0.5 },
        { name: 'LEMİNA', x: 1.5, z: 0.5 },
        { name: 'SARA', x: -1.5, z: 0.5 },
        { name: 'BARIŞ ALPER', x: 2.5, z: 2 },
        { name: 'LEROY SANÉ', x: -2.5, z: 2 },
        { name: 'İCARDİ', x: 0, z: 2.5 }
    ];
    
    players.forEach(player => scene.remove(player.mesh));
    players = [];
    
    formation.forEach(pos => {
        const playerData = { name: pos.name, number: Math.floor(Math.random() * 99) + 1 };
        const position = new THREE.Vector3(pos.x, 0, pos.z);
        createPlayer(playerData, position);
    });
    
    console.log('Formasyonu yerleştirildi');
}

// Pencere boyutlandırma
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Debug
window.gsDebug = {
    players,
    selectedPlayerType,
    clearField: () => {
        players.forEach(player => scene.remove(player.mesh));
        players = [];
    },
    addFormation: createFormation
};

// Başlat
window.addEventListener('load', init);

console.log('Basit Galatasaray AR Sahası v7.0');
console.log('El veya mouse ile oyuncu sürükle');