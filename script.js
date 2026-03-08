(function() {
    // ====== ELEMENTOS DEL DOM ======
    const err = document.getElementById('err');
    const audio = new Audio();
    const playBtn = document.getElementById('playBtn');
    const fileInfo = document.getElementById('fileInfo');
    
    // ====== CONFIGURACIÓN DE LA MÚSICA ======
    const songPath = "ytmp3free.cc_heroe-youtubemp3free.org.mp3";
    
    audio.loop = true;
    audio.preload = "auto";
    audio.src = songPath;
    
    // Mostrar errores
    function showError(msg) {
        err.textContent = msg;
        err.style.display = 'block';
        setTimeout(() => err.style.display = 'none', 4000);
    }
    
    // Eventos del audio
    audio.addEventListener('error', (e) => {
        console.error('Error al cargar audio:', e);
        fileInfo.innerHTML = '⚠️ No se encuentra el archivo MP3';
        fileInfo.style.background = 'rgba(255,0,0,0.2)';
        showError('Asegúrate de que el archivo "' + songPath + '" esté en la misma carpeta');
    });
    
    audio.addEventListener('canplaythrough', () => {
        fileInfo.innerHTML = '🎵 ' + songPath;
        fileInfo.style.background = 'rgba(255,215,0,0.2)';
    });
    
    audio.load();
    
    // Botón de play/pausa
    playBtn.onclick = async () => {
        try {
            if (audio.paused) {
                await audio.play();
                playBtn.textContent = '⏸️ Pausar';
            } else {
                audio.pause();
                playBtn.textContent = '🎵 Play canción de la amistad';
            }
        } catch(e) {
            showError('Haz clic en "Play" para reproducir la canción');
            console.log(e);
        }
    };
    
    // ====== VERIFICAR WEBGL ======
    try {
        const test = document.createElement('canvas').getContext('webgl') || 
                     document.createElement('canvas').getContext('experimental-webgl');
        if (!test) throw new Error('WebGL no activo');
    } catch(e) {
        showError('WebGL parece desactivado.');
        return;
    }
    
    // ====== THREE.JS - GALAXIA ======
    try {
        const canvas = document.getElementById('galaxy-canvas');
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
        renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.outputEncoding = THREE.sRGBEncoding;
        
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.minDistance = 15;
        controls.maxDistance = 200;
        controls.target.set(0, 0, 0);
        
        // Ajustar cámara según dispositivo
        function setCam() {
            const w = window.innerWidth, h = window.innerHeight;
            const isMobile = w < 768;
            camera.fov = isMobile ? 85 : 70;
            camera.position.set(0, isMobile ? 20 : 15, isMobile ? 95 : 70);
            camera.updateProjectionMatrix();
            controls.update();
        }
        setCam();
        window.addEventListener('resize', setCam);
        
        // ====== FONDO DE ESTRELLAS ======
        function makeStarTexture(size = 1024) {
            const c = document.createElement('canvas');
            c.width = c.height = size;
            const g = c.getContext('2d');
            const r = size / 2;
            
            // Gradiente de fondo
            const bg = g.createRadialGradient(r, r, r * 0.2, r, r, r);
            bg.addColorStop(0, '#110018');
            bg.addColorStop(1, '#000000');
            g.fillStyle = bg;
            g.fillRect(0, 0, size, size);
            
            // Estrellas
            for (let i = 0; i < 2500; i++) {
                const x = Math.random() * size, y = Math.random() * size;
                const base = Math.random() * 0.6 + 0.4;
                const glow = g.createRadialGradient(x, y, 0, x, y, Math.random() * 2.5 + 1.8);
                
                const colorType = Math.random();
                let colInner = `rgba(255,255,200,${0.7 * base})`;
                let colOuter = `rgba(200,180,255,${0.15 * base})`;
                
                if (colorType < 0.33) colOuter = `rgba(255,200,150,${0.15 * base})`;
                else if (colorType < 0.66) colOuter = `rgba(170,220,255,${0.15 * base})`;
                
                glow.addColorStop(0, colInner);
                glow.addColorStop(1, colOuter);
                g.fillStyle = glow;
                g.beginPath();
                g.arc(x, y, Math.random() * 1.5 + 0.8, 0, Math.PI * 2);
                g.fill();
            }
            return new THREE.CanvasTexture(c);
        }
        
        const bgGeo = new THREE.SphereGeometry(650, 64, 64);
        const starTex = makeStarTexture(1024);
        starTex.wrapS = starTex.wrapT = THREE.RepeatWrapping;
        const bg = new THREE.Mesh(bgGeo, new THREE.MeshBasicMaterial({ map: starTex, side: THREE.BackSide, transparent: false, opacity: 0.9 }));
        scene.add(bg);
        
        // ====== GRUPO DE LA GALAXIA ======
        const galaxy = new THREE.Group();
        scene.add(galaxy);
        
        // Frases personalizadas
    const phrases = [
    "✨ Dionys ✨", "❤️ Mi amor ❤️", "💕 Te quiero 💕",
    "💖 Eres única 💖", "🌹 Mi princesa 🌹", "💫 Eres mi luz 💫",
    "☀️ Mi sol ☀️", "🌙 Mi luna 🌙", "Hay chaparrita rica",
    "💞 Te adoro 💞", "🦋 Mariposa 🦋", "🌟 Brillamos juntos que dices 🌟",
    "🌈 Mi arcoíris 🌈", "🍫 Dulzura 🍫", "💝 Corazón mío 💝",
    "😊 Tu sonrisa 😊", "🎵 Nuestro ritmo 🎵", "🌌 Nuestra galaxia 🌌",
    "Para siempre", "Dionys 💖"
];
        
        const phraseCount = Math.max(phrases.length * 6, 200);
        const arms = 5;
        const radius = 88;
        const maxH = 25;
        
        function makeTextTexture(text, size = 50) {
            const c = document.createElement('canvas');
            c.width = 1024;
            c.height = 128;
            const g = c.getContext('2d');
            g.clearRect(0, 0, c.width, c.height);
            g.font = '800 ' + size + 'px -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial';
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.shadowColor = 'rgba(255,215,0,0.9)';
            g.shadowBlur = 25;
            g.fillStyle = 'rgba(255,245,210,1)';
            g.fillText(text, c.width / 2, c.height / 2);
            return new THREE.CanvasTexture(c);
        }
        
        for (let i = 0; i < phraseCount; i++) {
            const text = phrases[i % phrases.length];
            const tex = makeTextTexture(text, 52);
            const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
            
            const perArm = phraseCount / arms;
            const ang = (i % perArm) * (Math.PI * 2 / perArm);
            const armAng = Math.floor(i / perArm) * (Math.PI * 2 / arms);
            const dist = Math.pow(i / phraseCount, 0.7) * radius;
            const thickness = Math.pow(1 - (dist / radius), 1.8);
            
            const x = Math.cos(ang + armAng) * dist;
            const z = Math.sin(ang + armAng) * dist;
            const y = (Math.random() - 0.5) * maxH * thickness * 1.1;
            
            spr.position.set(x, y, z);
            spr.scale.set(24, 3.2, 1);
            galaxy.add(spr);
        }
        
        // Estrellas de la galaxia
        const starCount = 10000;
        const geom = new THREE.BufferGeometry();
        const pos = new Float32Array(starCount * 3);
        const colors = new Float32Array(starCount * 3);
        
        for (let i = 0; i < starCount; i++) {
            const ang = Math.random() * Math.PI * 2;
            const dist = Math.random() * radius * 1.3;
            const y = (Math.random() - 0.5) * 45 * Math.pow(1 - Math.min(dist, radius) / radius, 1.3);
            
            pos[i * 3] = Math.cos(ang) * dist;
            pos[i * 3 + 1] = y;
            pos[i * 3 + 2] = Math.sin(ang) * dist;
            
            const r = Math.random();
            if (r < 0.33) {
                colors[i * 3] = 1.0;
                colors[i * 3 + 1] = 0.9;
                colors[i * 3 + 2] = 0.7;
            } else if (r < 0.66) {
                colors[i * 3] = 0.8;
                colors[i * 3 + 1] = 0.9;
                colors[i * 3 + 2] = 1.0;
            } else {
                colors[i * 3] = 1.0;
                colors[i * 3 + 1] = 0.8;
                colors[i * 3 + 2] = 0.9;
            }
        }
        
        geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const starMaterial = new THREE.PointsMaterial({
            size: 0.35,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });
        galaxy.add(new THREE.Points(geom, starMaterial));
        
        // Núcleo central
        const coreGeo = new THREE.SphereGeometry(11, 64, 64);
        const coreMat = new THREE.MeshBasicMaterial({ color: 0xffaa55 });
        const core = new THREE.Mesh(coreGeo, coreMat);
        scene.add(core);
        
        // Anillo
        const ringGeo = new THREE.TorusGeometry(13, 0.8, 32, 100);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x88aaff, emissive: 0x224488, transparent: true, opacity: 0.7 });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.rotation.z = 0.3;
        scene.add(ring);
        
        // Halo
        function makeHaloTexture() {
            const c = document.createElement('canvas');
            c.width = c.height = 1024;
            const g = c.getContext('2d');
            const r = 512;
            const grd = g.createRadialGradient(r, r, r * 0.2, r, r, r);
            grd.addColorStop(0, 'rgba(255,200,100,0.3)');
            grd.addColorStop(0.4, 'rgba(180,150,255,0.2)');
            grd.addColorStop(0.8, 'rgba(100,150,255,0.1)');
            grd.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = grd;
            g.fillRect(0, 0, c.width, c.height);
            return new THREE.CanvasTexture(c);
        }
        
        const haloPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(340, 340),
            new THREE.MeshBasicMaterial({ map: makeHaloTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8, side: THREE.DoubleSide })
        );
        haloPlane.rotation.x = -Math.PI / 2;
        haloPlane.position.y = 0;
        scene.add(haloPlane);
        
        // ====== ANIMACIÓN ======
        let time = 0;
        function animate() {
            requestAnimationFrame(animate);
            time += 0.005;
            
            starTex.offset.x += 0.0002;
            galaxy.rotation.y += 0.0025;
            core.rotation.y += 0.01;
            ring.rotation.y += 0.008;
            ring.rotation.x = Math.PI / 2 + Math.sin(time * 0.5) * 0.05;
            haloPlane.rotation.z += 0.001;
            
            controls.update();
            renderer.render(scene, camera);
        }
        animate();
        
        // ====== EFECTO DE CORAZONES (DOBLE CLICK) ======
        const fx = document.getElementById('fx');
        const ctx2 = fx.getContext('2d');
        
        function resizeFx() {
            fx.width = Math.floor(innerWidth * devicePixelRatio);
            fx.height = Math.floor(innerHeight * devicePixelRatio);
            fx.style.width = innerWidth + 'px';
            fx.style.height = innerHeight + 'px';
        }
        resizeFx();
        window.addEventListener('resize', resizeFx);
        
        const hearts = [];
        
        function spawnHearts(x, y, n = 15) {
            x *= devicePixelRatio;
            y *= devicePixelRatio;
            for (let i = 0; i < n; i++) {
                const a = Math.random() * Math.PI * 2;
                hearts.push({
                    x, y,
                    vx: Math.cos(a) * (0.8 + Math.random()),
                    vy: -(1.2 + Math.random() * 1.5),
                    life: 1,
                    size: 14 + Math.random() * 18,
                    color: `hsl(${Math.random() * 60 + 40}, 90%, 70%)`
                });
            }
        }
        
        function drawHeart(x, y, size, color) {
            ctx2.save();
            ctx2.translate(x, y);
            ctx2.beginPath();
            ctx2.moveTo(0, -size * 0.3);
            ctx2.bezierCurveTo(size * 0.5, -size * 0.9, size * 1.2, -size * 0.1, 0, size * 0.8);
            ctx2.bezierCurveTo(-size * 1.2, -size * 0.1, -size * 0.5, -size * 0.9, 0, -size * 0.3);
            ctx2.fillStyle = color;
            ctx2.shadowColor = 'rgba(255,200,0,0.8)';
            ctx2.shadowBlur = 15;
            ctx2.fill();
            ctx2.restore();
        }
        
        let lastTap = 0;
        document.addEventListener('click', (e) => {
            const now = performance.now();
            if (now - lastTap < 350) spawnHearts(e.clientX, e.clientY, 18);
            lastTap = now;
        });
        
        document.addEventListener('touchend', (e) => {
            const now = performance.now();
            const t = e.changedTouches && e.changedTouches[0];
            if (now - lastTap < 350 && t) spawnHearts(t.clientX, t.clientY, 18);
            lastTap = now;
        });
        
        function loopFx() {
            ctx2.clearRect(0, 0, fx.width, fx.height);
            for (let i = hearts.length - 1; i >= 0; i--) {
                const h = hearts[i];
                h.x += h.vx;
                h.y += h.vy;
                h.vy += 0.03;
                h.life -= 0.01;
                ctx2.globalAlpha = Math.max(0, h.life);
                drawHeart(h.x, h.y, h.size, h.color);
                ctx2.globalAlpha = 1;
                if (h.life <= 0) hearts.splice(i, 1);
            }
            requestAnimationFrame(loopFx);
        }
        loopFx();
        
    } catch(e) {
        showError('Error en la galaxia: ' + e.message);
        console.error(e);
    }
})();