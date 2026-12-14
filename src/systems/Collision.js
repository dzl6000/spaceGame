import * as THREE from "three";

export class Collision {
    constructor(planets) {

        this.planets = planets;
    }

    resolve(object) {

        for (const planet of this.planets) {

            const offset = new THREE.Vector3()
                .subVectors(
                    object.position,
                    planet.position
                );

            const distance = offset.length();

            const minimumDistance =
                planet.radius +
                object.collisionRadius;

            if (distance >= minimumDistance) {
                continue;
            }

            // Direction away from planet center
            const normal = distance > 0.001
                ? offset.normalize()
                : new THREE.Vector3(0, 1, 0);

            // Move object outside the planet
            object.position
                .copy(planet.position)
                .addScaledVector(
                    normal,
                    minimumDistance
                );

            // Calculate inward velocity
            const inwardVelocity =
                object.velocity.dot(normal);

            // Remove velocity toward the surface
            if (inwardVelocity < 0) {

                object.velocity.addScaledVector(
                    normal,
                    -inwardVelocity
                );
            }
        }
    }
}