import * as THREE from 'three';

export class XRManager {
    constructor(renderer, rig) {
        this.renderer = renderer;
        this.rig = rig;
        this.controllers = [];

        this.init();
    }

    init() {
        this.renderer.xr.enabled = true;
        this.renderer.xr.setReferenceSpaceType('local-floor');

        for (let i = 0; i < 2; i++) {
            const controller = this.renderer.xr.getController(i);
            this.rig.add(controller);
            this.controllers.push(controller);

            const visual = new THREE.Mesh(
                new THREE.SphereGeometry(0.05, 8, 8),
                new THREE.MeshBasicMaterial({ color: 0xffffff })
            );

            controller.add(visual);
        }
    }

    getControllers() {
        return this.controllers;
    }
}