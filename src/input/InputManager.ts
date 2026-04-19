import * as Phaser from 'phaser';
import { Action } from './Action';

export class InputManager {
    private keyMappings: Map<Action, Phaser.Input.Keyboard.Key[]> = new Map();
    private scene: Phaser.Scene;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
        // Initialize empty arrays for each action
        for (const action in Action) {
            if (!isNaN(Number(action))) {
                this.keyMappings.set(Number(action) as Action, []);
            }
        }
    }

    /**
     * Binds a physical keycode to an abstract Action.
     */
    public bindKey(keyCode: number, action: Action) {
        if (!this.scene.input.keyboard) return;
        const keyObj = this.scene.input.keyboard.addKey(keyCode);
        this.keyMappings.get(action)?.push(keyObj);
    }

    /**
     * Returns a Set of all currently active Actions.
     */
    public getActiveActions(): Set<Action> {
        const active = new Set<Action>();
        for (const [action, keys] of this.keyMappings.entries()) {
            if (keys.some(key => key.isDown)) {
                active.add(action);
            }
        }
        return active;
    }

    /**
     * Helper to check if a specific action was just pressed this frame.
     */
    public isActionJustPressed(action: Action): boolean {
        const keys = this.keyMappings.get(action);
        if (!keys) return false;
        return keys.some(key => Phaser.Input.Keyboard.JustDown(key));
    }
}
