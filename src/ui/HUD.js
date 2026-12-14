export class HUD {
    constructor(spaceship, planets, destination) {

        this.spaceship = spaceship;
        this.planets = planets;
        this.destination = destination;

        this.element = document.createElement("div");

        this.element.id = "hud";

        this.element.innerHTML = `
            <div class="hud-panel telemetry">
                <div class="hud-label">
                    FLIGHT TELEMETRY
                </div>

                <div class="hud-speed">
                    <span id="speed">0.0</span>
                    <small>m/s</small>
                </div>

                <div>
                    NEAREST: <span id="nearest">--</span>
                </div>

                <div>
                    ALT: <span id="altitude">0.0</span> m
                </div>
            </div>

            <div class="hud-panel destination">
                <div class="hud-label">
                    DESTINATION
                </div>

                <div id="destination-name"></div>

                <div>
                    DIST: <span id="distance">0.0</span> m
                </div>
            </div>

            <div class="reticle"></div>

            <div class="flight-controls">
                W/S THRUST · ARROWS STEER · Q/E ROLL
                <br>
                SHIFT BOOST · SPACE BRAKE
            </div>
        `;

        document.body.appendChild(this.element);

        this.speedElement =
            this.element.querySelector("#speed");

        this.nearestElement =
            this.element.querySelector("#nearest");

        this.altitudeElement =
            this.element.querySelector("#altitude");

        this.destinationElement =
            this.element.querySelector("#destination-name");

        this.distanceElement =
            this.element.querySelector("#distance");
    }

    update() {

        const ship = this.spaceship;

        // Current speed
        this.speedElement.textContent =
            ship.velocity.length().toFixed(1);

        // Find nearest planetary surface
        let nearestPlanet = null;
        let nearestAltitude = Infinity;

        for (const planet of this.planets) {

            const distance =
                ship.position.distanceTo(planet.position);

            const altitude =
                distance - planet.radius;

            if (altitude < nearestAltitude) {

                nearestAltitude = altitude;
                nearestPlanet = planet;
            }
        }

        if (nearestPlanet) {

            this.nearestElement.textContent =
                nearestPlanet.name.toUpperCase();

            this.altitudeElement.textContent =
                nearestAltitude.toFixed(1);
        }

        // Destination
        if (this.destination) {

            this.destinationElement.textContent =
                this.destination.name.toUpperCase();

            const distance =
                ship.position.distanceTo(
                    this.destination.position
                ) - this.destination.radius;

            this.distanceElement.textContent =
                distance.toFixed(1);
        }
    }
}