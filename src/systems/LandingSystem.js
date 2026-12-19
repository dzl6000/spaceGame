export class LandingSystem {
    constructor(spaceship, alignment, telemetry) {
        this.spaceship = spaceship;
        this.alignment = alignment;
        this.telemetry = telemetry;
        this.takeoffSpeed = 2;
        this.landed = false;
        this.landedPlanet = null;

        this.maxDescentSpeed = 2;
        this.maxHorizontalSpeed = 1;
        this.maxAlignmentAngle = 5;

        this.status = "AIRBORNE";
    }

    update() {
        if (this.landed) {
            return;
        }

        const readings = this.telemetry.getReadings();

        if (!readings) {
            return;
        }

        this.status = "AIRBORNE";

        // Only evaluate touchdown at surface contact
        if (readings.clearance > 0.001) {
            return;
        }

        // Ignore movement away from the surface
        if (readings.verticalSpeed > 0) {
            return;
        }

        const safeLanding =
            this.alignment.active &&
            this.alignment.targetPlanet === readings.planet &&
            Math.abs(readings.verticalSpeed)
                <= this.maxDescentSpeed &&
            readings.horizontalSpeed
                <= this.maxHorizontalSpeed &&
            readings.alignmentAngle
                <= this.maxAlignmentAngle;

        if (safeLanding) {
            this.land(readings.planet);
        } else {
            this.status = "UNSAFE CONTACT";
        }
    }

    land(planet) {
        this.landed = true;
        this.landedPlanet = planet;
        this.status = "LANDED";

        this.spaceship.velocity.set(0, 0, 0);

        const up = this.spaceship.position.clone()
            .sub(planet.position)
            .normalize();

        this.spaceship.position.copy(planet.position)
            .addScaledVector(
                up,
                planet.radius
                    + this.spaceship.collisionRadius
            );

        console.log("Successfully landed on " + planet.name);
    }

    takeoff() {
    if (!this.landed || !this.landedPlanet) {
        return;
    }

    const ship = this.spaceship;
    const planet = this.landedPlanet;

    // Calculate planetary up
    const up = ship.position.clone()
        .sub(planet.position)
        .normalize();

    // Move slightly above the collision boundary
    ship.position.copy(planet.position)
        .addScaledVector(
            up,
            planet.radius
                + ship.collisionRadius
                + 0.1
        );

    // Apply initial upward velocity
    ship.velocity.copy(up)
        .multiplyScalar(this.takeoffSpeed);

    // Maintain landing assistance
    this.alignment.active = true;
    this.alignment.targetPlanet = planet;

    // Return to airborne state
    this.landed = false;
    this.landedPlanet = null;
    this.status = "AIRBORNE";

    console.log("Taking off from " + planet.name);
}

}