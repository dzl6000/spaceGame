import * as THREE from "three";

export class CameraController {
    constructor(camera, spaceship) {

        this.camera = camera;
        this.spaceship = spaceship;

        this.offset = new THREE.Vector3(
            0,
            6,
            18
        );

        this.smoothing = 5;
    }

    update(deltaTime) {

        const ship = this.spaceship;

        const desiredPosition = this.offset
            .clone()
            .applyQuaternion(ship.quaternion)
            .add(ship.position);

        const alpha =
            1 - Math.exp(-this.smoothing * deltaTime);

        this.camera.position.lerp(
            desiredPosition,
            alpha
        );

        this.camera.up
            .set(0, 1, 0)
            .applyQuaternion(ship.quaternion);

        const lookTarget = ship.position
            .clone()
            .addScaledVector(
                ship.getForwardDirection(),
                8
            );

        this.camera.lookAt(lookTarget);
    }
}