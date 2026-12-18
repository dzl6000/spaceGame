import * as THREE from "three";

export class Spaceship {
    constructor({
        position = new THREE.Vector3()
    } = {}) {

        this.mesh = new THREE.Group();

        this.velocity = new THREE.Vector3();
        this.collisionRadius = 4;

        this.acceleration = 40;
        this.lateralAcceleration = 20;
        this.verticalAcceleration = 20;
        this.maxSpeed = 150;
        this.boostSpeed = 400;
        this.rotationSpeed = 1.5;

        // Main body
        const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.7, 1, 4, 8),
            new THREE.MeshStandardMaterial({
                color: 0xcccccc,
                metalness: 0.4,
                roughness: 0.5
            })
        );

        body.rotation.x = -Math.PI / 2;

        this.mesh.add(body);

        // Nose
        const nose = new THREE.Mesh(
            new THREE.ConeGeometry(0.7, 2, 8),
            new THREE.MeshStandardMaterial({
                color: 0xdddddd
            })
        );

        nose.rotation.x = -Math.PI / 2;
        nose.position.z = -3;

        this.mesh.add(nose);

        // Wings
        const wings = new THREE.Mesh(
            new THREE.BoxGeometry(6, 0.2, 1.8),
            new THREE.MeshStandardMaterial({
                color: 0x777777
            })
        );

        wings.position.z = 0.5;

        this.mesh.add(wings);

        // Cockpit
        const cockpit = new THREE.Mesh(
            new THREE.SphereGeometry(0.65, 16, 16),
            new THREE.MeshStandardMaterial({
                color: 0x3388cc,
                metalness: 0.5,
                roughness: 0.2
            })
        );

        cockpit.scale.set(1, 0.7, 1.5);
        cockpit.position.set(0, 0.65, -1);

        this.mesh.add(cockpit);

        // Engine
        const engine = new THREE.Mesh(
            new THREE.CylinderGeometry(0.7, 0.7, 0.4, 16),
            new THREE.MeshStandardMaterial({
                color: 0x3399ff,
                emissive: 0x3399ff,
                emissiveIntensity: 2
            })
        );

        engine.rotation.x = Math.PI / 2;
        engine.position.z = 2.1;

        this.mesh.add(engine);

        this.mesh.position.copy(position);
    }

    get position() {
        return this.mesh.position;
    }

    get quaternion() {
        return this.mesh.quaternion;
    }

    addToScene(scene) {
        scene.add(this.mesh);
    }

    getForwardDirection() {
        return new THREE.Vector3(0, 0, -1)
            .applyQuaternion(this.quaternion);
    }
    getRightDirection() {
    return new THREE.Vector3(1, 0, 0)
        .applyQuaternion(this.quaternion);
    }

    getUpDirection() {
    return new THREE.Vector3(0, 1, 0)
        .applyQuaternion(this.quaternion);
    }

    update(deltaTime) {
        this.position.addScaledVector(
            this.velocity,
            deltaTime
        );
    }
}