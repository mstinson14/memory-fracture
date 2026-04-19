import { IAbility } from './abilities/IAbility';
import { Action } from '../input/Action';
import type Player from './Player';

export default class PlayerAbilities {
    private abilities: Map<string, IAbility> = new Map();

    /**
     * Adds an ability to the backpack.
     */
    public register(name: string, ability: IAbility) {
        this.abilities.set(name, ability);
    }

    /**
     * Retrieve an ability if you need to manually check its state (e.g. cooldown UI).
     */
    public get<T extends IAbility>(name: string): T | undefined {
        return this.abilities.get(name) as T;
    }

    /**
     * Unlocks an ability.
     */
    public unlock(name: string) {
        const ability = this.abilities.get(name);
        if (ability) ability.isUnlocked = true;
    }

    /**
     * Updates all unlocked abilities.
     */
    public update(player: Player, activeActions: Set<Action>, justPressedActions: Set<Action>, dt: number) {
        for (const ability of this.abilities.values()) {
            if (ability.isUnlocked) {
                ability.update(player, activeActions, justPressedActions, dt);
            }
        }
    }
}
