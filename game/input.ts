export class InputManager {
    public keys: { [key: string]: boolean } = {};

    private handleKeyDown = (e: KeyboardEvent) => {
        this.keys[e.code] = true;
    };

    private handleKeyUp = (e: KeyboardEvent) => {
        this.keys[e.code] = false;
    };

    init() {
        window.addEventListener('keydown', this.handleKeyDown);
        window.addEventListener('keyup', this.handleKeyUp);
    }

    destroy() {
        window.removeEventListener('keydown', this.handleKeyDown);
        window.removeEventListener('keyup', this.handleKeyUp);
    }
}
