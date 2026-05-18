import * as THREE from 'three';
import { POOL } from './Pool.js';

export class PhysicsEngine {
    constructor(rig, collidables) {
        this.rig = rig;
        this.collidables = collidables;

        this.velocity = new THREE.Vector3();

        this.prevHandPos = [
            new THREE.Vector3(),
            new THREE.Vector3()
        ];

        this.accumulator = 0;
        this.step = 1 / 60;
        this.substeps = 4;

        this.gravity = -0.015;
        this.friction = 0.95;
        this.handRadius = 0.15;
        this.pushMult = 2.8;
    }

    update(delta, controllers) {
        this.accumulator += delta;

        while (this.accumulator >= this.step) {
            this.fixedUpdate(controllers);
            this.accumulator -= this.step;
        }
    }

    fixedUpdate(controllers) {
        const subDelta = this.step / this.substeps;

        for (let s = 0; s < this.substeps; s++) {
            this.applyPhysics(controllers, subDelta);
        }
    }

    applyPhysics(controllers, dt) {
        let handHit = false;

        POOL.reset();

        for (let i = 0; i < 2; i++) {
            const ctrl = controllers[i];
            if (!ctrl || !ctrl.visible) continue;

            const currHand = POOL.getV3();
            ctrl.getWorldPosition(currHand);

            const moveVec = POOL.getV3().subVectors(currHand, this.prevHandPos[i]);

            if (moveVec.lengthSq() > 0.0001) {
                POOL.RAY.set(this.prevHandPos[i], moveVec.clone().normalize());
                POOL.RAY.far = moveVec.length() + this.handRadius;

                const hits = POOL.RAY.intersectObjects(this.collidables, true);

                if (hits.length > 0) {
                    const hit = hits[0];

                    const normal = hit.face
                        ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
                        : new THREE.Vector3(0, 1, 0);

                    const force = POOL.getV3()
                        .subVectors(this.prevHandPos[i], currHand)
                        .multiplyScalar(this.pushMult);

                    this.velocity.add(force);

                    const dot = this.velocity.dot(normal);
                    if (dot < 0) {
                        this.velocity.addScaledVector(normal, -dot * 1.2);
                    }

                    if (ctrl.gamepad?.hapticActuators?.[0]) {
                        ctrl.gamepad.hapticActuators[0].pulse(0.6, 15);
                    }

                    handHit = true;
                }
            }

            this.prevHandPos[i].copy(currHand);
        }

        if (!handHit) {
            this.velocity.y += this.gravity;
        }

        this.velocity.multiplyScalar(this.friction);

        if (isNaN(this.velocity.x)) {
            this.velocity.set(0, 0, 0);
        }

        this.rig.position.add(this.velocity);

        if (this.rig.position.y < 0) {
            this.rig.position.y = 0;
            this.velocity.y = Math.max(0, this.velocity.y);
        }
    }
}