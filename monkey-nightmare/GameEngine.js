import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { XRManager } from './XRManager.js';
import { PhysicsEngine } from './PhysicsEngine.js';
import { WorldManager } from './WorldManager.js';
import { AIManager } from './AIManager.js';
import { AudioManager } from './AudioManager.js';

class GameEngine {
    constructor() {
        this.clock = new THREE.Clock();
        this.initRenderer();

        this.world = new WorldManager(this.scene);
        this.world.build();

        this.xr = new XRManager(this.renderer, this.rig);
        this.physics = new PhysicsEngine(this.rig, this.world.collidables);
        this.ai = new AIManager(this.scene, this.rig, this.world.collidables);
        this.audio = new AudioManager(this.camera);

        this.monsterActive = false;

        this.setupUI();
        this.setupMonster();

        this.renderer.setAnimationLoop(() => this.update());
    }

    initRenderer() {
        this.scene = new THREE.Scene();
       this.scene.background = new THREE.Color(0x0a0a0a);

// meno aggressivo
this.scene.fog = new THREE.FogExp2(0x0a0a0a, 0.03);

// luce base più forte
this.scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.2));

// luce direzionale per vedere i modelli
const light = new THREE.DirectionalLight(0xffffff, 0.8);
light.position.set(5, 10, 5);
this.scene.add(light);
        

        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );

        this.renderer = new THREE.WebGLRenderer({
            antialias: false,
            powerPreference: "high-performance",
            precision: "mediump"
        });

        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.2));

        document.body.appendChild(this.renderer.domElement);
        document.body.appendChild(VRButton.createButton(this.renderer));

        this.rig = new THREE.Group();
        this.scene.add(this.rig);
        this.rig.add(this.camera);

        this.scene.add(new THREE.HemisphereLight(0x222222, 0x000000, 1));
    }

    setupUI() {
        document.getElementById('start-btn').addEventListener('click', () => {
            document.getElementById('overlay').style.display = 'none';
            this.audio.resume();

            // attiva il mostro DOPO delay
            setTimeout(() => {
                this.monsterActive = true;
            }, 5000);
        });
    }

    setupMonster() {
        // spawn lontano subito
        const angle = Math.random() * Math.PI * 2;
        const distance = 25;

        this.ai.mesh.position.set(
            Math.cos(angle) * distance,
            0,
            Math.sin(angle) * distance
        );
    }

    update() {
        const dt = Math.min(this.clock.getDelta(), 0.1);

        this.physics.update(dt, this.xr.getControllers());

        let monsterDist = 999;

        if (this.monsterActive) {
            monsterDist = this.ai.update(dt);
        }

        if (monsterDist < 15 && Math.random() < 0.05) {
            this.audio.playHeartbeat(1 - monsterDist / 15);
        }

        if (monsterDist < 1.3) {
            this.gameOver();
        }

        this.renderer.render(this.scene, this.camera);
    }

    gameOver() {
        const ds = document.getElementById('death-screen');
        if (!ds) return;

        ds.style.display = 'flex';

        setTimeout(() => {
            ds.style.display = 'none';
            this.rig.position.set(0, 0, 0);
            this.physics.velocity.set(0, 0, 0);

            // reset monster
            this.monsterActive = false;

            setTimeout(() => {
                this.setupMonster();
                this.monsterActive = true;
            }, 3000);

        }, 2000);
    }
}

new GameEngine();