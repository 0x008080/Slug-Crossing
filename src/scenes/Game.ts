import Phaser from 'phaser';
import {
    BUSH_KEYS, CENTER_X, COLORS, GROUND_Y, INTRO, MEAN_SLUG, PLAYER, ROCK_KEYS,
    SCORE_HUD, SPAWN, WIDTH, WORLD_SPEED,
} from '../config';
import { stopMusic } from '../audio';
import { addBackdrop, addLabel, addMuteButton, addSparkles, Backdrop, enterScene, goTo, scrollBackdrop } from '../ui';

type Phase = 'intro' | 'running' | 'over';

/** Where the title screen left things, so the run picks up from the same picture. */
export type TitleHandoff = {
    playerY: number;
    meanSlugX: number;
    skyX: number;
    groundX: number;
};
type ArcadeSprite = Phaser.Physics.Arcade.Sprite;
type ArcadeImage = Phaser.Physics.Arcade.Image;

/**
 * The run. The player is chased by the mean slug: rocks knock the player back toward it,
 * and the player slowly recovers toward PLAYER.homeX. Getting caught ends the game.
 *
 * Flow: intro (instructions, nothing spawns) -> running (spawners on) -> over (to GameOver).
 * The title screen hands over its scene as it stands (see TitleHandoff), so the student and the
 * mean slug start exactly where they were.
 */
export class Game extends Phaser.Scene {
    private phase: Phase;
    private score: number;

    private backdrop: Backdrop;

    private player: ArcadeSprite;
    private meanSlug: ArcadeSprite;

    private slugs: Phaser.Physics.Arcade.Group;
    private rocks: Phaser.Physics.Arcade.Group;
    private bushes: Phaser.Physics.Arcade.Group;

    private scoreText: Phaser.GameObjects.Text;
    private sparkles: Phaser.GameObjects.Particles.ParticleEmitter;

    private lastJumpAt = 0;
    private airJumpUsed = false;
    private wasOnGround = true;
    private stunned = false;              // true while the knockback slide plays
    private rollTimer?: Phaser.Time.TimerEvent;
    private handoff?: TitleHandoff;

    constructor() {
        super('Game');
    }

    init(data: { handoff?: TitleHandoff }) {
        this.handoff = data.handoff;
        // Scene instances are reused between runs, so reset every bit of state here.
        this.phase = 'intro';
        this.score = 0;
        this.lastJumpAt = 0;
        this.airJumpUsed = false;
        this.wasOnGround = true;
        this.stunned = false;
        this.rollTimer = undefined;
    }

    create() {
        enterScene(this, !this.handoff);
        stopMusic();
        this.backdrop = addBackdrop(this, true);
        if (this.handoff) {
            this.backdrop.sky.tilePositionX = this.handoff.skyX;
            this.backdrop.ground!.tilePositionX = this.handoff.groundX;
        }

        // The floor is an invisible static body along the ground line.
        const floor = this.add.zone(0, GROUND_Y, WIDTH * 2, 40).setOrigin(0);
        this.physics.add.existing(floor, true);

        this.createPlayer();
        this.createMeanSlug();
        this.physics.add.collider(this.player, floor);

        const groundObjects = { allowGravity: false, immovable: true };
        this.bushes = this.physics.add.group(groundObjects);
        this.rocks = this.physics.add.group(groundObjects);
        this.slugs = this.physics.add.group(groundObjects);

        // One overlap per group, instead of one per spawned object.
        this.physics.add.overlap(this.player, this.slugs, (_p, slug) => this.collectSlug(slug as ArcadeSprite));
        this.physics.add.overlap(this.player, this.rocks, (_p, rock) => this.hitRock(rock as ArcadeImage));
        this.physics.add.overlap(this.player, this.meanSlug, () => this.endGame(), () => this.phase === 'running');

        this.sparkles = addSparkles(this);

        this.scoreText = addLabel(this, SCORE_HUD.x, SCORE_HUD.y, '0', 50).setDepth(10).setVisible(false);

        addMuteButton(this);
        this.input.on(Phaser.Input.Events.POINTER_DOWN, this.onPointerDown, this);
        this.input.keyboard?.on(Phaser.Input.Keyboard.Events.KEY_DOWN + 'SPACE', this.jump, this);

        this.playIntro();
    }

    update(_time: number, delta: number) {
        scrollBackdrop(this.backdrop, delta);

        this.updatePlayer();
        this.despawnOffscreen();
    }

    // ---- setup -------------------------------------------------------------

    private createPlayer() {
        const { body } = PLAYER;
        // Pick up mid-hop if the student was in the air on the title screen.
        const y = Math.min(this.handoff?.playerY ?? GROUND_Y, GROUND_Y);
        this.player = this.physics.add.sprite(PLAYER.homeX, y, 'player', 'run1')
            .setOrigin(0.5, 1)
            .setScale(PLAYER.scale)
            .setGravityY(PLAYER.gravity)
            .setCollideWorldBounds(true)
            .setDepth(2);
        this.player.body!.setSize(body.width, body.height, false);
        this.player.body!.setOffset(body.offsetX, body.offsetY);
        this.wasOnGround = y >= GROUND_Y;
        this.player.play(this.wasOnGround ? 'running' : 'jumping');
    }

    private createMeanSlug() {
        const x = this.handoff?.meanSlugX ?? MEAN_SLUG.chaseX;
        this.meanSlug = this.physics.add.sprite(x, GROUND_Y, 'mean_slug', 'meanslug_1')
            .setOrigin(0.5, 1)
            .setScale(MEAN_SLUG.scale)
            .setImmovable(true)
            .setDepth(2)
            .play('meanslugrunning');
        (this.meanSlug.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);

        // The title screen's mean slug sways and lunges: ease it into its chasing spot.
        this.tweens.add({ targets: this.meanSlug, x: MEAN_SLUG.chaseX, duration: INTRO.catchUpMs, ease: 'Sine.easeInOut' });
    }

    // ---- intro -------------------------------------------------------------

    private playIntro() {
        const first = addLabel(this, CENTER_X, 400, 'TAP screen to\njump and avoid ROCKS', 30);
        this.tweens.add({
            targets: first,
            y: '+=50',
            duration: INTRO.firstMessageMs,
            onComplete: () => first.destroy(),
        });

        this.time.delayedCall(INTRO.secondMessageDelayMs, () => {
            const lines = [
                addLabel(this, CENTER_X, 400, 'Collect as many', 30),
                addLabel(this, CENTER_X, 440, 'Banana Slugs', 30, COLORS.accent),
                addLabel(this, CENTER_X, 480, 'as you can', 30),
            ];
            this.tweens.add({
                targets: lines,
                y: '+=50',
                duration: INTRO.secondMessageMs,
                onComplete: () => {
                    lines.forEach((line) => line.destroy());
                    this.startRun();
                },
            });
        });
    }

    private startRun() {
        this.phase = 'running';
        this.scoreText.setVisible(true);

        const rockDelay = SPAWN.rockGap.map((gap) => (gap / WORLD_SPEED) * 1000) as [number, number];
        this.repeatEvery(rockDelay, () => this.spawnRock());
        this.repeatEvery(SPAWN.slugDelay, () => this.spawnSlug());
        this.repeatEvery(SPAWN.bushDelay, () => this.spawnBush());
    }

    // ---- spawning ----------------------------------------------------------

    /** Calls `fn` over and over, waiting a random time from `range` before each call. */
    private repeatEvery(range: [number, number], fn: () => void) {
        this.time.delayedCall(Phaser.Math.Between(...range), () => {
            if (this.phase === 'over') return;
            fn();
            this.repeatEvery(range, fn);
        });
    }

    // Atlas textures must be given a frame: without one the sprite (and its physics body) is the whole sheet.
    private spawnOnGround(group: Phaser.Physics.Arcade.Group, speed: number, key: string, frame?: string) {
        const obj = group.create(SPAWN.spawnX, GROUND_Y, key, frame) as ArcadeSprite;
        obj.setOrigin(0.5, 1);
        obj.setVelocityX(-speed);
        return obj;
    }

    private spawnSlug() {
        const slug = this.spawnOnGround(this.slugs, WORLD_SPEED + SPAWN.slugExtraSpeed, 'slug', 'slug1');
        slug.setDepth(2).play('slugwalk');
    }

    private spawnRock() {
        const rock = this.spawnOnGround(this.rocks, WORLD_SPEED, Phaser.Utils.Array.GetRandom(ROCK_KEYS)).setDepth(2);

        // Sizes and offsets are in unscaled image pixels.
        const { width, height } = rock.frame;
        const w = width * SPAWN.rockBody.width;
        const h = height * SPAWN.rockBody.height;
        const body = rock.body as Phaser.Physics.Arcade.Body;
        body.setSize(w, h, false);
        body.setOffset((width - w) / 2, height - h);
    }

    private spawnBush() {
        // Bushes are scenery: drawn behind the player and never collided with.
        this.spawnOnGround(this.bushes, WORLD_SPEED, Phaser.Utils.Array.GetRandom(BUSH_KEYS)).setDepth(1);
    }

    private despawnOffscreen() {
        for (const group of [this.slugs, this.rocks, this.bushes]) {
            for (const obj of group.getChildren() as ArcadeImage[]) {
                if (obj.x < SPAWN.despawnX) obj.destroy();
            }
        }
    }

    // ---- player ------------------------------------------------------------

    private onPointerDown(_pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) {
        if (over.length > 0) return; // tapped the mute button, not the screen
        this.jump();
    }

    private jump() {
        if (this.phase === 'over') return;

        const body = this.player.body as Phaser.Physics.Arcade.Body;
        const now = this.time.now;

        if (body.blocked.down) {
            this.lastJumpAt = now;
        } else if (!this.airJumpUsed && now - this.lastJumpAt > PLAYER.doubleJumpDelayMs) {
            this.airJumpUsed = true;
        } else {
            return;
        }

        this.player.setVelocityY(PLAYER.jumpVelocity);
        if (!this.rollTimer) this.player.play('jumping');
    }

    private updatePlayer() {
        const body = this.player.body as Phaser.Physics.Arcade.Body;
        const onGround = body.blocked.down;

        if (onGround && !this.wasOnGround) {
            this.airJumpUsed = false;
            if (!this.rollTimer) this.player.play('running');
        }
        this.wasOnGround = onGround;

        // After a knockback, creep back toward the home position.
        if (this.phase === 'running' && !this.stunned) {
            const behind = this.player.x < PLAYER.homeX;
            this.player.setVelocityX(behind ? PLAYER.recoverSpeed : 0);
            if (!behind) this.player.x = PLAYER.homeX;
        }
    }

    private collectSlug(slug: ArcadeSprite) {
        this.sparkles.emitParticleAt(this.player.x, this.player.y - this.player.displayHeight / 2, 5);
        slug.destroy();

        this.score += 1;
        this.scoreText.setText(String(this.score));
    }

    private hitRock(rock: ArcadeImage) {
        rock.destroy();

        this.stunned = true;
        this.player.setVelocityX(0);
        this.tweens.add({
            targets: this.player,
            x: this.player.x - PLAYER.knockback,
            duration: PLAYER.knockbackMs,
            ease: 'Quad.easeOut',
            onComplete: () => { this.stunned = false; },
        });

        this.player.play('rolling');
        this.rollTimer?.remove();
        this.rollTimer = this.time.delayedCall(PLAYER.rollMs, () => {
            this.rollTimer = undefined;
            const onGround = (this.player.body as Phaser.Physics.Arcade.Body).blocked.down;
            this.player.play(onGround ? 'running' : 'jumping');
        });
    }

    private endGame() {
        if (this.phase === 'over') return;
        this.phase = 'over';

        // Freeze on the moment of getting caught, then fade out.
        this.physics.pause();
        this.player.anims.pause();
        this.meanSlug.anims.pause();
        this.time.delayedCall(300, () => goTo(this, 'GameOver', { score: this.score }));
    }
}
