import { Action } from '../../input/Action';
import type Player from '../Player';

export interface IAbility {
    // Is the ability currently unlocked by the player?
    isUnlocked: boolean;
    
    // Core update loop for the ability (checking cooldowns, applying forces)
    update(player: Player, activeActions: Set<Action>, justPressedActions: Set<Action>, dt: number): void;
}
