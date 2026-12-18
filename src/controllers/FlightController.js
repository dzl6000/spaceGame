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

        const rotation = ship.rotationSpeed * deltaTime;

        // Pitch and roll
        if (!this.alignment.active) {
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

        // Apply planetary alignment
        this.alignment.update(deltaTime);

        // Gravity compensation
        if (this.alignment.active) {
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

        // Boost
        const boosting = input.isPressed("ShiftLeft");

        const acceleration = boosting
            ? ship.acceleration * 3
            : ship.acceleration;

        const maxSpeed = boosting
            ? ship.boostSpeed
            : ship.maxSpeed;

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
                -ship.lateralAcceleration * deltaTime
            );
        }

        // Lateral thrust - right
        if (input.isPressed("KeyD")) {
            ship.velocity.addScaledVector(
                right,
                ship.lateralAcceleration * deltaTime
            );
        }

        // Vertical thrust - up
        if (input.isPressed("KeyR")) {
            ship.velocity.addScaledVector(
                up,
                ship.verticalAcceleration * deltaTime
            );
        }

        // Vertical thrust - down
        if (input.isPressed("KeyF")) {
            ship.velocity.addScaledVector(
                up,
                -ship.verticalAcceleration * deltaTime
            );
        }

        // Braking
        if (input.isPressed("Space")) {
            ship.velocity.multiplyScalar(
                Math.exp(-3 * deltaTime)
            );

            // Eliminate tiny residual movement
            if (ship.velocity.length() < 0.05) {
                ship.velocity.set(0, 0, 0);
            }
        }

        // Limit maximum speed
        if (ship.velocity.length() > maxSpeed) {
            ship.velocity.setLength(maxSpeed);
        }

        // Update spaceship position
        ship.update(deltaTime);
    }
}