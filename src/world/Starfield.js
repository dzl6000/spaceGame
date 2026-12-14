import * as THREE from "three";

export class Starfield {
    constructor({
        count = 6000,
        radius = 10000
    } = {}) {

        const positions = [];

        for (let i = 0; i < count; i++) {

            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(
                2 * Math.random() - 1
            );

            const x =
                radius * Math.sin(phi) * Math.cos(theta);

            const y =
                radius * Math.sin(phi) * Math.sin(theta);

            const z =
                radius * Math.cos(phi);

            positions.push(x, y, z);
        }

        const geometry = new THREE.BufferGeometry();

        geometry.setAttribute(
            "position",
            new THREE.Float32BufferAttribute(
                positions,
                3
            )
        );

        const material = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 1.5,
            sizeAttenuation: false
        });

        this.mesh = new THREE.Points(
            geometry,
            material
        );
    }

    addToScene(scene) {
        scene.add(this.mesh);
    }
}