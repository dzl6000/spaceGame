import * as THREE from "three";

import { Planet } from "./entities/Planet.js";
import { Spaceship } from "./entities/Spaceship.js";
import { Starfield } from "./world/Starfield.js";
import { Input } from "./systems/Input.js";
import { FlightController } from "./controllers/FlightController.js";
import { CameraController } from "./controllers/CameraController.js";
import { HUD } from "./ui/HUD.js";
import { Gravity } from "./systems/Gravity.js";
import { Collision } from "./systems/Collision.js";
import { PlanetaryAlignment }
    from "./systems/PlanetaryAlignment.js";
import { PlanetaryTelemetry }
    from "./systems/PlanetaryTelemetry.js";
import { LandingSystem }
    from "./systems/LandingSystem.js";

import "./style.css";

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

// Camera
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    20000
);

// Renderer
const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(
    window.innerWidth,
    window.innerHeight
);

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

document.body.appendChild(renderer.domElement);

// Starfield
const starfield = new Starfield();
starfield.addToScene(scene);

// Starting planet
const planetA = new Planet({
    name: "Haven",
    radius: 40,
    color: 0x448844,
    position: new THREE.Vector3(0, 0, 0),
    gravity: 9.8
});

planetA.addToScene(scene);

// Destination planet
const planetB = new Planet({
    name: "Ember",
    radius: 65,
    color: 0xbb5533,
    position: new THREE.Vector3(700, 200, -1200),
    gravity: 6
});

planetB.addToScene(scene);

const planets = [
    planetA,
    planetB
];

const gravity = new Gravity(planets);

const collision = new Collision(planets);

// Lighting
const ambientLight = new THREE.AmbientLight(
    0xffffff,
    0.3
);

scene.add(ambientLight);

const sunlight = new THREE.DirectionalLight(
    0xffffff,
    2
);

sunlight.position.set(100, 80, 50);

scene.add(sunlight);

// Spaceship
const spaceship = new Spaceship({
    position: new THREE.Vector3(0, 55, 0)
});

spaceship.addToScene(scene);

// Initially point toward Ember
spaceship.mesh.lookAt(
    spaceship.position.clone()
        .multiplyScalar(2)
        .sub(planetB.position)
);

const input = new Input();

const alignment = new PlanetaryAlignment(
    spaceship,
    planets
);

const flightController = new FlightController(
    spaceship,
    input,
    alignment,
    gravity
);

// Camera controller
const cameraController = new CameraController(
    camera,
    spaceship
);

//Telemetry
const telemetry = new PlanetaryTelemetry(
    spaceship,
    planets
);

//Landing
const landing = new LandingSystem(
    spaceship,
    alignment,
    telemetry
);

// HUD
const hud = new HUD(
    spaceship,
    planets,
    planetB,
    alignment,
    telemetry,
    landing
);

// Initialize camera position
camera.position.copy(
    cameraController.offset
        .clone()
        .applyQuaternion(spaceship.quaternion)
        .add(spaceship.position)
);

cameraController.update(0);

// Window resizing
window.addEventListener("resize", () => {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});

// Game loop
let previousTime = performance.now();

function animate(currentTime) {

    requestAnimationFrame(animate);

    const deltaTime = Math.min(
        (currentTime - previousTime) / 1000,
        0.05
    );

    previousTime = currentTime;

    if (landing.landed) {
    // Takeoff controls
    if (input.isPressed("KeyR")) {
        landing.takeoff();
    }
} else {
    // Normal flight physics
    gravity.apply(spaceship, deltaTime);

    flightController.update(deltaTime);

    landing.update();

    collision.resolve(spaceship);
}
// Automatic landing gear deployment
const readings = telemetry.getReadings();

const deployGear =
    landing.landed ||
    (
        alignment.active &&
        readings &&
        readings.clearance <= 10
    );

spaceship.setLandingGear(deployGear);
spaceship.updateLandingGear(deltaTime);
    // Update camera
    cameraController.update(deltaTime);

    // Update background stars
    starfield.mesh.position.copy(camera.position);

    // Update instruments
    hud.update();

    // Render universe
    renderer.render(scene, camera);
}
requestAnimationFrame(animate);