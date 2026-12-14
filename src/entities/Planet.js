import * as THREE from "three";

export class Planet {
    constructor({
        name = "Unnamed Planet",
        radius = 40,
        color = 0x448844,
        position = new THREE.Vector3(),
        gravity = 9.8
    } = {}) {

        this.name = name;
        this.radius = radius;
        this.gravity = gravity;

        const geometry = new THREE.SphereGeometry(
            radius,
            64,
            64
        );

        const material = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 1
        });

        this.mesh = new THREE.Mesh(
            geometry,
            material
        );

        this.mesh.position.copy(position);
    }

    get position() {
        return this.mesh.position;
    }

    addToScene(scene) {
        scene.add(this.mesh);
    }
}