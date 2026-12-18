import * as THREE from "three";

export class PlanetaryAlignment {
    constructor(spaceship, planets) {
        this.spaceship = spaceship;
        this.planets = planets;

        this.active = false;
        this.targetPlanet = null;

        this.maxAltitude = 100;
        this.alignmentSpeed = 3;
    }

    getNearestPlanet() {
        let nearest = null;
        let altitude = Infinity;

        for (const planet of this.planets) {
            const distance =
                this.spaceship.position.distanceTo(
                    planet.position
                ) - planet.radius;

            if (distance < altitude) {
                altitude = distance;
                nearest = planet;
            }
        }

        return {
            planet: nearest,
            altitude
        };
    }

    toggle() {
        if (this.active) {
            this.deactivate();
            return;
        }

        const { planet, altitude } =
            this.getNearestPlanet();

        if (planet && altitude <= this.maxAltitude) {
            this.targetPlanet = planet;
            this.active = true;
        }
    }

    deactivate() {
        this.active = false;
        this.targetPlanet = null;
    }

    update(deltaTime) {
        if (!this.active || !this.targetPlanet) {
            return;
        }

        const ship = this.spaceship;
        const planet = this.targetPlanet;

        const altitude =
            ship.position.distanceTo(planet.position)
            - planet.radius;

        if (altitude > this.maxAltitude) {
            this.deactivate();
            return;
        }

        // Calculate planetary up.
        const up = ship.position.clone()
            .sub(planet.position)
            .normalize();

        // Preserve our heading along the surface.
        const forward = ship.getForwardDirection();

        forward.addScaledVector(
            up,
            -forward.dot(up)
        );

        // Handle the ship pointing directly
        // toward or away from the planet.
        if (forward.lengthSq() < 0.0001) {
            forward.crossVectors(
                up,
                ship.getRightDirection()
            );
        }

        forward.normalize();

        const right = new THREE.Vector3()
            .crossVectors(forward, up)
            .normalize();

        const backward = forward.clone().negate();

        const rotationMatrix = new THREE.Matrix4()
            .makeBasis(right, up, backward);

        const targetQuaternion = new THREE.Quaternion()
            .setFromRotationMatrix(rotationMatrix);

        const alpha =
            1 - Math.exp(
                -this.alignmentSpeed * deltaTime
            );

        ship.quaternion.slerp(
            targetQuaternion,
            alpha
        );
    }
}