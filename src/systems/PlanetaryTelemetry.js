export class PlanetaryTelemetry {
    constructor(spaceship, planets) {
        this.spaceship = spaceship;
        this.planets = planets;
    }

    getReadings() {
        const ship = this.spaceship;

        let nearestPlanet = null;
        let altitude = Infinity;

        // Find the nearest planetary surface
        for (const planet of this.planets) {
            const distance =
                ship.position.distanceTo(planet.position)
                - planet.radius;

            if (distance < altitude) {
                altitude = distance;
                nearestPlanet = planet;
            }
        }

        if (!nearestPlanet) {
            return null;
        }

        // Calculate planetary up
        const up = ship.position.clone()
            .sub(nearestPlanet.position)
            .normalize();

        // Calculate vertical speed
        const verticalSpeed = ship.velocity.dot(up);

        // Remove vertical velocity to find
        // horizontal velocity
        const horizontalVelocity = ship.velocity.clone()
            .addScaledVector(up, -verticalSpeed);

        const horizontalSpeed =
            horizontalVelocity.length();

        // Calculate clearance above the surface
        const clearance = Math.max(
            0,
            altitude - ship.collisionRadius
        );

        // Calculate ship alignment in degrees
        const shipUp = ship.getUpDirection();

        const alignmentAngle =
            shipUp.angleTo(up) * 180 / Math.PI;

        return {
            planet: nearestPlanet,
            altitude,
            clearance,
            verticalSpeed,
            horizontalSpeed,
            alignmentAngle
        };
    }
}