import * as THREE from 'three';

export class AudioManager {
    constructor(camera) {
        this.listener = new THREE.AudioListener();
        camera.add(this.listener);

        this.context = THREE.AudioContext.getContext();

        this.masterGain = this.context.createGain();
        this.masterGain.connect(this.context.destination);
    }

    resume() {
        if (this.context.state === 'suspended') {
            this.context.resume();
        }
    }

    playHeartbeat(intensity) {
        const now = this.context.currentTime;

        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(60, now);

        gain.gain.setValueAtTime(intensity * 0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + 0.12);
    }
}