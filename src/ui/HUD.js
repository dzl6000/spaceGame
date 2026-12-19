export class HUD {
    constructor(spaceship, planets, destination, alignment, telemetry, landing) {

        this.spaceship = spaceship;
        this.planets = planets;
        this.destination = destination;
        this.alignment = alignment;
        this.telemetry = telemetry;
        this.landing = landing;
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

        <div>
            MODE: <span id="flight-mode">FREE FLIGHT</span>
        </div>
    </div>

    <div class="hud-panel destination">
        <div class="hud-label">
            DESTINATION
        </div>

        <div id="destination-name">--</div>

        <div>
            DISTANCE: <span id="distance">0.0</span> m
        </div>
    </div>

    <div class="landing-panel" id="landing-panel">
        <div class="landing-heading">
            LANDING TELEMETRY
        </div>

        <div>
            CLEARANCE:
            <span id="clearance">0.0</span> m
        </div>

        <div>
            VERTICAL SPEED:
            <span id="vertical-speed">0.0</span> m/s
        </div>

        <div>
            HORIZONTAL SPEED:
            <span id="horizontal-speed">0.0</span> m/s
        </div>

        <div>
            ALIGNMENT:
            <span id="alignment-angle">0.0</span>°
        </div>

        <div>
    GEAR: <span id="gear-status">RETRACTED</span>
        </div>
        <div class="landing-status">
        STATUS: <span id="landing-status">AIRBORNE</span>
        </div>

        <div id="takeoff-prompt" class="takeoff-prompt">
            PRESS R TO TAKE OFF
        </div>

    </div>

    <div class="reticle"></div>

    <div class="flight-controls">
        W/S THRUST · ARROWS STEER · Q/E ROLL
        <br>
        A/D STRAFE · R/F VERTICAL THRUST
        <br>
        SHIFT BOOST · SPACE BRAKE · L ALIGNMENT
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

    // Flight mode
    document.getElementById("flight-mode").textContent =
        this.alignment.active
            ? "LANDING ASSIST"
            : "FREE FLIGHT";

    // Landing telemetry
    const readings = this.telemetry.getReadings();

    const landingPanel =
        document.getElementById("landing-panel");

    landingPanel.style.display =
        readings && readings.altitude <= 100
            ? "block"
            : "none";

    if (readings) {
        document.getElementById("clearance").textContent =
            readings.clearance.toFixed(1);

        document.getElementById("vertical-speed").textContent =
            (readings.verticalSpeed > 0 ? "+" : "")
            + readings.verticalSpeed.toFixed(1);

        document.getElementById("horizontal-speed").textContent =
            readings.horizontalSpeed.toFixed(1);

        document.getElementById("alignment-angle").textContent =
            readings.alignmentAngle.toFixed(1);
    }

    // Landing status
    const landingStatus =
        document.getElementById("landing-status");

    landingStatus.textContent = this.landing.status;

    landingStatus.style.color =
        this.landing.landed
            ? "#66ff99"
            : this.landing.status === "UNSAFE CONTACT"
                ? "#ff6666"
                : "";

    // Takeoff prompt
    document.getElementById("takeoff-prompt")
        .style.display = this.landing.landed
            ? "block"
            : "none";

// Landing gear status
const gearStatus =
    document.getElementById("gear-status");

const extension = ship.landingGearExtension;

if (extension >= 0.999) {
    gearStatus.textContent = "DEPLOYED";
    gearStatus.style.color = "#66ff99";
} else if (extension <= 0.001) {
    gearStatus.textContent = "RETRACTED";
    gearStatus.style.color = "";
} else {
    gearStatus.textContent =
        ship.landingGearTarget === 1
            ? "EXTENDING"
            : "RETRACTING";

    gearStatus.style.color = "#ffcc66";
}
}
}