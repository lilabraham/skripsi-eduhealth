import * as THREE from 'https://cdn.skypack.dev/three@0.136.0';

document.addEventListener("DOMContentLoaded", () => {
    
    const container = document.getElementById('canvas-3d-wrapper');
    const imagePath = 'assets/virus-3d.png'; // Pastikan path benar
    
    if (!container) return;

    // --- 1. SETUP SCENE & FOG ---
    const scene = new THREE.Scene();
    // Fog putih halus agar object 'fading' ke dalam background (Depth Effect)
    scene.fog = new THREE.FogExp2(0xffffff, 0.025); 

    // --- 2. CAMERA SETUP (Cinematic FOV) ---
    // FOV 45mm setara lensa mata manusia (natural)
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    
    // POSISI KAMERA:
    // Z=14: Jarak aman agar tidak terlalu besar
    // X=0: Center di canvas (karena canvas sudah ditaruh di kanan via CSS)
    camera.position.set(0, 0, 14); 

    // --- 3. RENDERER (High Quality) ---
    const renderer = new THREE.WebGLRenderer({ 
        alpha: true, 
        antialias: true,
        powerPreference: "high-performance"
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Tajam di Retina, ringan di HP
    renderer.toneMapping = THREE.ACESFilmicToneMapping; // Color grading seperti film
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Fade in smooth
    setTimeout(() => { container.style.opacity = '1'; }, 500);

    // --- 4. MATERIAL & GEOMETRY ---
    const loader = new THREE.TextureLoader();
    
    loader.load(imagePath, (texture) => {
        
        // Sphere dengan segment tinggi (128) agar terlihat bulat sempurna
        const geometry = new THREE.SphereGeometry(3.5, 128, 128); 
        
        const material = new THREE.MeshStandardMaterial({
            map: texture,
            bumpMap: texture,
            bumpScale: 0.08, // Texture depth halus
            roughness: 0.5,  // Semi-matte (organik)
            metalness: 0.1,
            color: 0xffffff,
        });

        const virusMesh = new THREE.Mesh(geometry, material);
        
        // POSISI OBJECT:
        // Geser sedikit ke kiri (-1.5) agar masuk ke area 'safe zone' layout 
        // dan tidak terlalu mojok kanan.
        virusMesh.position.set(-1.5, 0, 0);
        
        scene.add(virusMesh);

        // --- 5. PREMIUM LIGHTING (Studio Setup) ---
        
        // A. Ambient (Fill Light) - Soft white
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);

        // B. Key Light (Main Source) - Warm, from Top Right
        const keyLight = new THREE.DirectionalLight(0xffcccc, 1.0); // Sedikit kemerahan
        keyLight.position.set(10, 10, 10);
        scene.add(keyLight);

        // C. Rim Light (Backlight) - Cool, from Back Left
        // Ini kuncinya! Memberikan garis cahaya di pinggir object (Apple Style)
        const rimLight = new THREE.SpotLight(0xccddff, 2.5);
        rimLight.position.set(-10, 5, -15);
        rimLight.lookAt(virusMesh.position);
        scene.add(rimLight);

        // D. Bottom Bounce (Refleksi lantai)
        const bounceLight = new THREE.PointLight(0xffffff, 0.5);
        bounceLight.position.set(0, -10, 5);
        scene.add(bounceLight);

        // --- 6. ORGANIC ANIMATION ENGINE ---
        
        // Mouse State
        let mouseX = 0;
        let mouseY = 0;
        let targetX = 0;
        let targetY = 0;
        
        const windowHalfX = window.innerWidth / 2;
        const windowHalfY = window.innerHeight / 2;

        document.addEventListener('mousemove', (event) => {
            // Normalisasi posisi mouse (-1 s/d 1)
            mouseX = (event.clientX - windowHalfX) * 0.0005;
            mouseY = (event.clientY - windowHalfY) * 0.0005;
        }, { passive: true });

        const clock = new THREE.Clock();

        const animate = () => {
            requestAnimationFrame(animate);

            const time = clock.getElapsedTime();

            // 1. BREATHING (Scale Pulse)
            // Detak sangat lambat (frequency 0.8)
            const breathe = 1 + Math.sin(time * 0.8) * 0.015;
            virusMesh.scale.set(breathe, breathe, breathe);

            // 2. ORGANIC FLOATING (Sinusoidal Combination)
            // Naik turun (Y) + Drift kiri kanan (X) dengan frekuensi beda agar tidak loop kaku
            virusMesh.position.y = Math.sin(time * 0.6) * 0.3; 
            virusMesh.position.x = -1.5 + Math.cos(time * 0.4) * 0.2; // Base X is -1.5

            // 3. ROTATION (Continuous Slow Spin)
            virusMesh.rotation.y += 0.0015; // Putar sumbu Y pelan
            virusMesh.rotation.x = Math.sin(time * 0.2) * 0.05; // Sedikit nunduk/dongak

            // 4. MOUSE PARALLAX (Smooth Lerp)
            // Object menoleh sedikit mengikuti mouse
            targetX = mouseX * 5;
            targetY = mouseY * 5;
            
            // Interpolasi rotasi agar smooth (Inertia)
            virusMesh.rotation.y += 0.05 * (targetX - (virusMesh.rotation.y % (Math.PI * 2)));
            virusMesh.rotation.x += 0.05 * (targetY - virusMesh.rotation.x);

            // 5. RENDER
            renderer.render(scene, camera);
        };

        animate();
    });

    // --- 7. RESPONSIVE RESIZE ---
    window.addEventListener('resize', () => {
        if (!container) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
});