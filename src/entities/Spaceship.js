import * as THREE from "three";

export class Spaceship {

    constructor({ position = new THREE.Vector3() } = {}) {

        // Spaceship object
        this.mesh = new THREE.Group();
        this.mesh.position.copy(position);

        // Physics
        this.velocity = new THREE.Vector3();
        this.collisionRadius = 4;

        // Free flight characteristics
        this.acceleration = 40;
        this.maxSpeed = 150;
        this.boostSpeed = 400;
        this.rotationSpeed = 1.5;

        this.lateralAcceleration = 20;
        this.verticalAcceleration = 20;

        // Landing assistance characteristics
        this.landingAcceleration = 8;
        this.landingLateralAcceleration = 8;
        this.landingVerticalAcceleration = 4;
        this.landingMaxSpeed = 25;
        this.landingRotationSpeed = 0.75;

        // Spaceship geometry
        this.createShip();

        // Landing gear initialization
        this.landingGear = new THREE.Group();
        this.landingGearExtension = 0;
        this.landingGearTarget = 0;
        this.landingGearSpeed = 2;
        this.landingLegs = [];

        this.createLandingGear();

        this.mesh.add(this.landingGear);
    }

    // ==========================================
    // SPACESHIP GEOMETRY
    // ==========================================

    createShip() {

        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0xaaaaaa,
            metalness: 0.5,
            roughness: 0.4
        });

        const wingMaterial = new THREE.MeshStandardMaterial({
            color: 0x666666,
            metalness: 0.5,
            roughness: 0.5
        });

        const cockpitMaterial = new THREE.MeshStandardMaterial({
            color: 0x3388cc,
            metalness: 0.4,
            roughness: 0.2
        });

        const engineMaterial = new THREE.MeshStandardMaterial({
            color: 0x3388ff,
            emissive: 0x2266ff,
            emissiveIntensity: 2
        });

        // Main body
        const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.8, 1, 4, 12),
            bodyMaterial
        );

        body.rotation.x = -Math.PI / 2;

        this.mesh.add(body);

        // Nose
        const nose = new THREE.Mesh(
            new THREE.ConeGeometry(0.8, 2, 12),
            bodyMaterial
        );

        nose.rotation.x = -Math.PI / 2;
        nose.position.z = -3;

        this.mesh.add(nose);

        // Wings
        const wings = new THREE.Mesh(
            new THREE.BoxGeometry(6, 0.2, 1.8),
            wingMaterial
        );

        wings.position.z = 0.5;

        this.mesh.add(wings);

        // Cockpit
        const cockpit = new THREE.Mesh(
            new THREE.SphereGeometry(0.65, 16, 16),
            cockpitMaterial
        );

        cockpit.scale.set(1, 0.7, 1.5);
        cockpit.position.set(0, 0.65, -1);

        this.mesh.add(cockpit);

        // Engine
        const engine = new THREE.Mesh(
            new THREE.CylinderGeometry(0.65, 0.65, 0.4, 12),
            engineMaterial
        );

        engine.rotation.x = Math.PI / 2;
        engine.position.z = 2.1;

        this.mesh.add(engine);
    }

    // ==========================================
    // LANDING GEAR GEOMETRY
    // ==========================================

    createLandingGear() {

        const legMaterial = new THREE.MeshStandardMaterial({
            color: 0x777777,
            metalness: 0.6,
            roughness: 0.4
        });

        const footMaterial = new THREE.MeshStandardMaterial({
            color: 0x333333,
            roughness: 0.8
        });

        // One front leg and two rear legs
        const positions = [
            new THREE.Vector3(0, -0.6, -1.5),
            new THREE.Vector3(-1.5, -0.1, 0.8),
            new THREE.Vector3(1.5, -0.1, 0.8)
        ];

        for (const position of positions) {

            const leg = new THREE.Group();

            leg.position.copy(position);

            // Landing strut
            const strut = new THREE.Mesh(
                new THREE.CylinderGeometry(
                    0.12,
                    0.18,
                    1,
                    8
                ),
                legMaterial
            );

            // Landing foot
            const foot = new THREE.Mesh(
                new THREE.CylinderGeometry(
                    0.35,
                    0.45,
                    0.2,
                    12
                ),
                footMaterial
            );

            leg.add(strut);
            leg.add(foot);

            this.landingGear.add(leg);

            this.landingLegs.push({
                group: leg,
                strut: strut,
                foot: foot
            });
        }

        this.landingGear.visible = false;
    }

    // ==========================================
    // LANDING GEAR CONTROLS
    // ==========================================

    setLandingGear(deployed) {

        this.landingGearTarget = deployed ? 1 : 0;
    }

    updateLandingGear(deltaTime) {

        const difference =
            this.landingGearTarget
            - this.landingGearExtension;

        const movement =
            this.landingGearSpeed * deltaTime;

        // Smoothly extend or retract
        if (Math.abs(difference) <= movement) {

            this.landingGearExtension =
                this.landingGearTarget;

        } else {

            this.landingGearExtension +=
                Math.sign(difference) * movement;
        }

        const extension = this.landingGearExtension;

        // Hide fully retracted landing gear
        this.landingGear.visible = extension > 0.001;

        // Calculate current strut length
       for (const leg of this.landingLegs) {

    // Calculate the length needed to reach the ground
    const fullLength =
        this.collisionRadius
        + leg.group.position.y
        - 0.1;

    const length =
        0.2 + extension * (fullLength - 0.2);

    leg.strut.scale.y = length;
    leg.strut.position.y = -length / 2;

    leg.foot.position.y = -length;
}
    }

    // ==========================================
    // POSITION AND ORIENTATION
    // ==========================================

    get position() {

        return this.mesh.position;
    }

    get quaternion() {

        return this.mesh.quaternion;
    }

    addToScene(scene) {

        scene.add(this.mesh);
    }

    // ==========================================
    // DIRECTION VECTORS
    // ==========================================

    getForwardDirection() {

        return new THREE.Vector3(0, 0, -1)
            .applyQuaternion(this.quaternion);
    }

    getRightDirection() {

        return new THREE.Vector3(1, 0, 0)
            .applyQuaternion(this.quaternion);
    }

    getUpDirection() {

        return new THREE.Vector3(0, 1, 0)
            .applyQuaternion(this.quaternion);
    }

    // ==========================================
    // PHYSICS UPDATE
    // ==========================================

    update(deltaTime) {

        this.position.addScaledVector(
            this.velocity,
            deltaTime
        );
    }
}