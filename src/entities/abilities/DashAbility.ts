import { IAbility } from './IAbility';
import { Action } from '../../input/Action';
import type Player from '../Player';

export default class DashAbility implements IAbility {
    public isUnlocked: boolean = true;
    
    public dashSpeed: number = 600;
    public dashDurationMs: number = 150;
    public cooldownMs: number = 1000;

    private isDashing: boolean = false;
    private dashTimer: number = 0;
    private cooldownTimer: number = 0;

    update(player: Player, activeActions: Set<Action>, justPressedActions: Set<Action>, dt: number): void {
        if (!player.body) return;

        // Decrease timers
        if (this.cooldownTimer > 0) this.cooldownTimer -= dt;
        if (this.dashTimer > 0) {
            this.dashTimer -= dt;
            if (this.dashTimer <= 0) {
                this.stopDash(player);
            }
        }

        // Prevent other actions if currently dashing
        if (this.isDashing) {
            // Force horizontal velocity, keep Y at 0
            const direction = player.flipX ? -1 : 1;
            player.setVelocity(this.dashSpeed * direction, 0);
            return;
        }

        // Try to trigger dash
        if (justPressedActions.has(Action.DASH) && this.cooldownTimer <= 0) {
            this.startDash(player);
        }
    }

    private startDash(player: Player) {
        this.isDashing = true;
        this.dashTimer = this.dashDurationMs;
        this.cooldownTimer = this.cooldownMs;
        
        // Suspend gravity temporarily
        (player.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    }

    private stopDash(player: Player) {
        this.isDashing = false;
        // Restore gravity
        (player.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);
        // Reset velocity so we don't carry dash momentum forever
        player.setVelocityX(0);
    }

    // For unit testing
    public getIsDashing() { return this.isDashing; }
    public getCooldown() { return this.cooldownTimer; }
}
