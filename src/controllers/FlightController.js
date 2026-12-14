export class FlightController {
    constructor(spaceship, input) {

        this.spaceship = spaceship;
        this.input = input;
    }

    update(deltaTime) {

        const ship = this.spaceship;
        const input = this.input;

        const rotation =
            ship.rotationSpeed * deltaTime;

        // Pitch
        if (input.isPressed("ArrowUp")) {
            ship.mesh.rotateX(-rotation);
        }

        if (input.isPressed("ArrowDown")) {
            ship.mesh.rotateX(rotation);
        }

        // Yaw
        if (input.isPressed("ArrowLeft")) {
            ship.mesh.rotateY(rotation);
        }

        if (input.isPressed("ArrowRight")) {
            ship.mesh.rotateY(-rotation);
        }

        // Roll
        if (input.isPressed("KeyQ")) {
            ship.mesh.rotateZ(rotation);
        }

        if (input.isPressed("KeyE")) {
            ship.mesh.rotateZ(-rotation);
        }

        const forward = ship.getForwardDirection();

        const boosting =
            input.isPressed("ShiftLeft");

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

        // Braking
        if (input.isPressed("Space")) {
            ship.velocity.multiplyScalar(
                Math.exp(-3 * deltaTime)
            );
        }

        // Speed limit
        if (ship.velocity.length() > maxSpeed) {
            ship.velocity.setLength(maxSpeed);
        }

        ship.update(deltaTime);
    }
}