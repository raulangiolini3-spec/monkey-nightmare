import * as THREE from 'three';

export class WorldManager {
    constructor(scene) {
        this.scene = scene;
        this.collidables = [];
    }

    build() {
        // FLOOR
        const floor = new THREE.Mesh(
            new THREE.PlaneGeometry(100, 100),
            new THREE.MeshStandardMaterial({ color: 0x111111 })
        );

        floor.rotation.x = -Math.PI / 2;
        this.scene.add(floor);
        this.collidables.push(floor);

        // TREES (visual)
        const treeGeo = new THREE.BoxGeometry(0.6, 12, 0.6);
        const treeMat = new THREE.MeshBasicMaterial({ color: 0x050505 });

        const instanced = new THREE.InstancedMesh(treeGeo, treeMat, 60);
        const dummy = new THREE.Object3D();

        for (let i = 0; i < 60; i++) {
            dummy.position.set(
                Math.random() * 80 - 40,
                6,
                Math.random() * 80 - 40
            );

            dummy.updateMatrix();
            instanced.setMatrixAt(i, dummy.matrix);

            // COLLIDER (cheap box)
            const col = new THREE.Mesh(
                new THREE.BoxGeometry(0.7, 12, 0.7),
                new THREE.MeshBasicMaterial({ visible: false })
            );

            col.position.copy(dummy.position);
            this.scene.add(col);
            this.collidables.push(col);
        }

        this.scene.add(instanced);
    }
}