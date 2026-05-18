import * as THREE from 'three';
import { POOL } from './Pool.js';

const STATE = {
    IDLE: 0,
    STALK: 1,
    CHASE: 2,
    SEARCH: 3
};

export class AIManager {
    constructor(scene, player, collidables) {
        this.scene = scene;
        this.player = player;
        this.collidables = collidables;

        this.state = STATE.IDLE;
        this.awareness = 0;

        this.speed = 0.04;

        this.mesh = this.createMesh();
        this.scene.add(this.mesh);
    }

    createMesh() {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 2, 0.5),
            new THREE.MeshBasicMaterial({ color: 0x000000 })
        );

        return mesh;
    }

    update(dt) {
        const dist = this.mesh.position.distanceTo(this.player.position);
        const canSee = this.checkLOS();

        switch (this.state) {

            case STATE.IDLE:
                if (dist < 20) this.state = STATE.STALK;
                break;

            case STATE.STALK:
                this.move(this.player.position, 0.02);
                if (canSee) this.awareness += dt;
                if (this.awareness > 2 || dist < 5) this.state = STATE.CHASE;
                break;

            case STATE.CHASE:
                this.move(this.player.position, 0.08);
                if (!canSee && dist > 15) this.state = STATE.SEARCH;
                break;

            case STATE.SEARCH:
                this.awareness -= dt * 0.5;
                if (this.awareness <= 0) this.state = STATE.IDLE;
                break;
        }

        return dist;
    }

    checkLOS() {
        const dir = POOL.getV3()
            .subVectors(this.player.position, this.mesh.position)
            .normalize();

        POOL.RAY.set(this.mesh.position, dir);

        const hits = POOL.RAY.intersectObjects(this.collidables, true);

        return hits.length === 0 ||
               hits[0].distance > this.mesh.position.distanceTo(this.player.position);
    }

    move(target, speed) {
        const dir = POOL.getV3()
            .subVectors(target, this.mesh.position);

        dir.y = 0;
        dir.normalize();

        this.mesh.position.addScaledVector(dir, speed);

        this.mesh.lookAt(
            target.x,
            this.mesh.position.y,
            target.z
        );
    }
}