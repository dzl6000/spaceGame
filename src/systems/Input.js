export class Input {
    constructor() {

        this.keys = new Set();

        window.addEventListener("keydown", (event) => {
            this.keys.add(event.code);

            if ([
                "Space",
                "ArrowUp",
                "ArrowDown",
                "ArrowLeft",
                "ArrowRight"
            ].includes(event.code)) {
                event.preventDefault();
            }
        });

        window.addEventListener("keyup", (event) => {
            this.keys.delete(event.code);
        });

        window.addEventListener("blur", () => {
            this.keys.clear();
        });
    }

    isPressed(key) {
        return this.keys.has(key);
    }
}