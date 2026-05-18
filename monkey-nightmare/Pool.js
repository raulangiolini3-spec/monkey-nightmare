import * as THREE from 'three';

export const POOL = {
    V3: Array.from({ length: 30 }, () => new THREE.Vector3()),
    QUAT: Array.from({ length: 10 }, () => new THREE.Quaternion()),
    MAT4: Array.from({ length: 10 }, () => new THREE.Matrix4()),
    RAY: new THREE.Raycaster(),
    V3_IDX: 0,

    getV3() {
        const v = this.V3[this.V3_IDX];
        this.V3_IDX = (this.V3_IDX + 1) % this.V3.length;
        return v.set(0, 0, 0);
    },

    reset() {
        this.V3_IDX = 0;
    }
};