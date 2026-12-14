import * as THREE from "three";

export class Gravity {
    constructor(planets) {

        this.planets = planets;
    }

    getAcceleration(position) {

        const acceleration = new THREE.Vector3();

        for (const planet of this.planets) {

            const direction = new THREE.Vector3()
                .subVectors(
                    planet.position,
                    position
                );

            const distance = direction.length();

            if (distance < 0.001) {
                continue;
            }

            const effectiveDistance = Math.max(
                distance,
                planet.radius
            );

            const strength =
                planet.gravity *
                Math.pow(
                    planet.radius / effectiveDistance,
                    2
                );

            direction.normalize();

            acceleration.addScaledVector(
                direction,
                strength
            );
        }

        return acceleration;
    }

    apply(object, deltaTime) {

        const acceleration =
            this.getAcceleration(object.position);

        object.velocity.addScaledVector(
            acceleration,
            deltaTime
        );
    }
}