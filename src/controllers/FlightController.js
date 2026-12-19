export class FlightController {
    constructor(spaceship, input, alignment, gravity) {
        this.spaceship = spaceship;
        this.input = input;
        this.alignment = alignment;
        this.gravity = gravity;

        this.lWasPressed = false;
    }

    update(deltaTime) {
        const ship = this.spaceship;
        const input = this.input;

        // Toggle planetary alignment
        const lPressed = input.isPressed("KeyL");

        if (lPressed && !this.lWasPressed) {
            this.alignment.toggle();
        }

        this.lWasPressed = lPressed;

        // Update planetary alignment
        this.alignment.update(deltaTime);

        const assisted = this.alignment.active;

        // Select rotation speed
        const rotationSpeed = assisted
            ? ship.landingRotationSpeed
            : ship.rotationSpeed;

        const rotation = rotationSpeed * deltaTime;

        // Pitch and roll
        if (!assisted) {
            if (input.isPressed("ArrowUp")) {
                ship.mesh.rotateX(-rotation);
            }

            if (input.isPressed("ArrowDown")) {
                ship.mesh.rotateX(rotation);
            }

            if (input.isPressed("KeyQ")) {
                ship.mesh.rotateZ(rotation);
            }

            if (input.isPressed("KeyE")) {
                ship.mesh.rotateZ(-rotation);
            }
        }

        // Yaw
        if (input.isPressed("ArrowLeft")) {
            ship.mesh.rotateY(rotation);
        }

        if (input.isPressed("ArrowRight")) {
            ship.mesh.rotateY(-rotation);
        }

        // Gravity compensation
        if (assisted) {
            const gravityAcceleration =
                this.gravity.getAcceleration(ship.position);

            ship.velocity.addScaledVector(
                gravityAcceleration,
                -deltaTime
            );
        }

        // Calculate local movement directions
    const forward = ship.getForwardDirection();
    const right = ship.getRightDirection();
    const up = ship.getUpDirection();

    // Keep assisted thrust relative to the planetary surface
    if (assisted && this.alignment.targetPlanet) {
    const planet = this.alignment.targetPlanet;

    const planetaryUp = ship.position.clone()
        .sub(planet.position)
        .normalize();

    // Project forward thrust onto the surface
    forward.addScaledVector(
        planetaryUp,
        -forward.dot(planetaryUp)
    );

    if (forward.lengthSq() < 0.0001) {
        forward.crossVectors(planetaryUp, right);
    }

    forward.normalize();

    // Calculate perpendicular horizontal thrust
    right.crossVectors(forward, planetaryUp)
        .normalize();

    // Vertical thrust is always radial
    up.copy(planetaryUp);
}

        // Boost is only available during free flight
        const boosting =
            !assisted && input.isPressed("ShiftLeft");

        // Select flight characteristics
        const acceleration = assisted
            ? ship.landingAcceleration
            : boosting
                ? ship.acceleration * 3
                : ship.acceleration;

        const lateralAcceleration = assisted
            ? ship.landingLateralAcceleration
            : ship.lateralAcceleration;

        const verticalAcceleration = assisted
            ? ship.landingVerticalAcceleration
            : ship.verticalAcceleration;

        const maxSpeed = assisted
            ? ship.landingMaxSpeed
            : boosting
                ? ship.boostSpeed
                : ship.maxSpeed;

        // Preserve momentum when activating assistance
        const speedBeforeThrust = ship.velocity.length();

        // Forward thrust
        if (input.isPressed("KeyW")) {
            ship.velocity.addScaledVector(
                forward,
                acceleration * deltaTime
            );
        }

        // Reverse thrust
        if (input.isPressed("KeyS")) {
            ship.velocity.addScaledVector(
                forward,
                -acceleration * deltaTime
            );
        }

        // Lateral thrust - left
        if (input.isPressed("KeyA")) {
            ship.velocity.addScaledVector(
                right,
                -lateralAcceleration * deltaTime
            );
        }

        // Lateral thrust - right
        if (input.isPressed("KeyD")) {
            ship.velocity.addScaledVector(
                right,
                lateralAcceleration * deltaTime
            );
        }

        // Vertical thrust - up
        if (input.isPressed("KeyR")) {
            ship.velocity.addScaledVector(
                up,
                verticalAcceleration * deltaTime
            );
        }

        // Vertical thrust - down
        if (input.isPressed("KeyF")) {
            ship.velocity.addScaledVector(
                up,
                -verticalAcceleration * deltaTime
            );
        }

        // Speed limit
        const allowedSpeed = assisted
            ? Math.max(maxSpeed, speedBeforeThrust)
            : maxSpeed;

        if (ship.velocity.length() > allowedSpeed) {
            ship.velocity.setLength(allowedSpeed);
        }

        // Braking
        if (input.isPressed("Space")) {
            ship.velocity.multiplyScalar(
                Math.exp(-3 * deltaTime)
            );

            if (ship.velocity.length() < 0.05) {
                ship.velocity.set(0, 0, 0);
            }
        }

        // Update spaceship position
if (assisted && this.alignment.targetPlanet) {
    const planet = this.alignment.targetPlanet;

    // Calculate current distance from planet center
    const offset = ship.position.clone()
        .sub(planet.position);

    const radius = offset.length();
    const up = offset.clone().normalize();

    // Separate vertical and horizontal velocity
    const verticalSpeed = ship.velocity.dot(up);

    const horizontalVelocity = ship.velocity.clone()
        .addScaledVector(up, -verticalSpeed);

    // Calculate intended distance from planet center
    const targetRadius = radius
        + verticalSpeed * deltaTime;

    // Apply horizontal movement
    const newUp = offset.clone()
        .addScaledVector(horizontalVelocity, deltaTime)
        .normalize();

    // Rotate velocity to follow planetary curvature
    const transport = ship.quaternion.clone()
        .setFromUnitVectors(up, newUp);

    ship.velocity.applyQuaternion(transport);

    // Carry the ship's orientation around the planet
ship.quaternion.premultiply(transport).normalize();

    // Position ship at the intended altitude
    ship.position.copy(planet.position)
        .addScaledVector(newUp, targetRadius);

} else {
    ship.update(deltaTime);
}
    }
}