import { IAbility } from './IAbility';
import { Action } from '../../input/Action';
import type Player from '../Player';

export default class DoubleJumpAbility implements IAbility {
    public isUnlocked: boolean = true;
    public maxJumps: number = 2;
    private currentJumps: number = 0;

    update(player: Player, activeActions: Set<Action>, justPressedActions: Set<Action>, dt: number): void {
        if (!player.body) return;

        const isTouchingGround = player.body.touching.down || player.body.blocked.down;

        // Reset jumps when touching ground
        if (isTouchingGround) {
            this.currentJumps = 0;
        }

        // Handle jump logic
        if (justPressedActions.has(Action.JUMP)) {
            if (isTouchingGround) {
                // First jump
                player.setVelocityY(player.getJumpVelocity());
                this.currentJumps = 1;
            } else if (this.currentJumps > 0 && this.currentJumps < this.maxJumps) {
                // Double jump
                player.setVelocityY(player.getJumpVelocity());
                this.currentJumps++;
            }
        }
    }

    // For unit testing
    public getCurrentJumps() { return this.currentJumps; }
}
