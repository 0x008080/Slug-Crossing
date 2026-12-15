import Phaser from 'phaser';
import { CENTER_X, FADE_MS, GROUND_Y, MEAN_SLUG, NIGHT, PLAYER, SPAWN, TITLE, WORLD_SPEED } from '../config';
import { addTwinkles, addVignette } from '../atmosphere';
import { bestScore } from '../storage';
import { fadeOutMusic, playMusic, playSfx } from '../audio';
import type { TitleHandoff } from './Game';
import { addBackdrop, addButton, addLabel, addMuteButton, addSparkles, Backdrop, enterScene, goTo, scrollBackdrop } from '../ui';

/** Registry key: set once the player has tapped past the "Tap to start" screen. */
const STARTED = 'title.started';

/**
 * Title screen. The first visit waits for a tap, which also unlocks audio. Behind the menu
 * a small attract loop plays: the student runs, banana slugs crawl in to be collected,
 * and the mean slug lurks at the left edge, lunging now and then. Stars twinkle and the
 * screen edges are darkened for a night feel.
 */
export class MainMenu extends Phaser.Scene {
    private backdrop: Backdrop;
    private player: Phaser.GameObjects.Sprite;
    private slugs: Phaser.GameObjects.Group;
    private sparkles: Phaser.GameObjects.Particles.ParticleEmitter;
    private meanSlug: Phaser.GameObjects.Sprite;
    private chase = { sway: 0, lunge: 0 };   // offsets added to the mean slug's x each frame
    private updateTwinkles: () => void;
    /** Everything that belongs to the title, not the scene: faded out when the run starts. */
    private titleUi: Phaser.GameObjects.GameObject[];

    constructor() {
        super('MainMenu');
    }

    create() {
        enterScene(this);
        this.titleUi = [];
        this.backdrop = addBackdrop(this, true);
        const twinkles = addTwinkles(this, this.backdrop.sky);
        this.updateTwinkles = twinkles.update;
        this.titleUi.push(...twinkles.sparkles);
        this.titleUi.push(addVignette(this, 4)); // over the actors, under the logo, buttons and labels
        this.addLogo();
        this.addBestScore();
        this.addActors();
        addMuteButton(this);

        if (this.registry.get(STARTED)) {
            playMusic(this, 'menu_music');
            this.showButtons(false);
        } else {
            this.showTapToStart();
        }
    }

    update(_time: number, delta: number) {
        scrollBackdrop(this.backdrop, delta);
        this.updateTwinkles();
        this.meanSlug.x = MEAN_SLUG.chaseX + this.chase.sway + this.chase.lunge;

        const step = (WORLD_SPEED + SPAWN.slugExtraSpeed) * (delta / 1000);
        for (const slug of this.slugs.getChildren() as Phaser.GameObjects.Sprite[]) {
            slug.x -= step;
            if (slug.x <= this.player.x + 20) {
                this.sparkles.emitParticleAt(this.player.x, this.player.y - this.player.displayHeight / 2, 5);
                slug.destroy();
            }
        }
    }

    private addLogo() {
        const logo = this.add.image(CENTER_X, TITLE.logoY, 'logo').setScale(TITLE.logoScale).setDepth(5);
        this.titleUi.push(logo);

        // The logo is thin navy line art, which disappears against the night sky.
        // A pale glow lifts it off the background (WebGL only; Canvas gets a soft backing instead).
        if (this.renderer.type === Phaser.WEBGL) {
            logo.enableFilters();
            logo.filters!.internal.addGlow(0xfff6d0, 3, 0, 1, false, 10, 8).setPaddingOverride(null);
        } else {
            this.titleUi.push(this.add.ellipse(CENTER_X, TITLE.logoY, 400, 300, 0xffffff, 0.25).setDepth(4));
        }

        this.tweens.add({
            targets: logo,
            y: TITLE.logoY - TITLE.logoFloat,
            duration: 2200,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1,
        });
    }

    private addBestScore() {
        const best = bestScore();
        if (best > 0) this.titleUi.push(addLabel(this, CENTER_X, TITLE.bestY, `BEST ${best}`, 32, '#fdc700').setDepth(5));
    }

    private addActors() {
        this.player = this.add.sprite(PLAYER.homeX, GROUND_Y, 'player', 'run1')
            .setOrigin(0.5, 1).setScale(PLAYER.scale).setDepth(2)
            .play('running');

        this.meanSlug = this.add.sprite(MEAN_SLUG.chaseX, GROUND_Y, 'mean_slug', 'meanslug_1')
            .setOrigin(0.5, 1).setScale(MEAN_SLUG.scale).setDepth(2)
            .play('meanslugrunning');
        this.chase = { sway: -30, lunge: 0 };
        this.tweens.add({
            targets: this.chase,
            sway: 15,
            duration: 1800,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1,
        });
        this.lungeLoop();

        this.slugs = this.add.group();
        this.sparkles = addSparkles(this);
        this.spawnSlugLoop();
    }

    /**
     * Starts the run without a cut: the title's logo, buttons and overlays fade away while the
     * student, the mean slug and the scrolling scene carry on, then the game takes over from
     * exactly that picture. The mute button is in the same spot on both screens, so it stays.
     */
    private handOffToGame() {
        this.input.enabled = false;
        this.time.removeAllEvents(); // no new banana slugs, lunges or twinkles
        fadeOutMusic(this, FADE_MS);

        const fading = [...this.titleUi, ...(this.slugs.getChildren() as Phaser.GameObjects.Sprite[])];
        this.tweens.add({
            targets: fading,
            alpha: 0,
            duration: FADE_MS,
            onComplete: () => {
                const handoff: TitleHandoff = {
                    playerY: this.player.y,
                    meanSlugX: this.meanSlug.x,
                    skyX: this.backdrop.sky.tilePositionX,
                    groundX: this.backdrop.ground!.tilePositionX,
                };
                this.scene.start('Game', { handoff });
            },
        });
    }

    /** Every few seconds the mean slug darts forward, and the student hops in fright. */
    private lungeLoop() {
        this.time.delayedCall(Phaser.Math.Between(...NIGHT.lungeDelay), () => {
            this.meanSlug.anims.timeScale = 2;
            this.tweens.chain({
                targets: this.chase,
                tweens: [
                    { lunge: NIGHT.lungeDistance, duration: 220, ease: 'Quad.easeOut' },
                    { lunge: NIGHT.lungeDistance, duration: 150 },
                    { lunge: 0, duration: 700, ease: 'Sine.easeInOut' },
                ],
                onComplete: () => { this.meanSlug.anims.timeScale = 1; },
            });

            this.player.play('jumping');
            this.tweens.add({
                targets: this.player,
                y: GROUND_Y - NIGHT.hopHeight,
                duration: 280,
                delay: 80,
                ease: 'Quad.easeOut',
                yoyo: true,
                onComplete: () => this.player.play('running'),
            });

            this.lungeLoop();
        });
    }

    private spawnSlugLoop() {
        this.time.delayedCall(Phaser.Math.Between(...TITLE.slugDelay), () => {
            const slug = this.add.sprite(SPAWN.spawnX, GROUND_Y, 'slug', 'slug1')
                .setOrigin(0.5, 1).setDepth(1).play('slugwalk');
            this.slugs.add(slug);
            this.spawnSlugLoop();
        });
    }

    private showTapToStart() {
        const prompt = addLabel(this, CENTER_X, TITLE.tapToStartY, 'TAP TO START', 44, '#fdc700').setDepth(5);
        this.tweens.add({
            targets: prompt,
            alpha: 0.35,
            duration: 800,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1,
        });

        const start = (_pointer?: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[] = []) => {
            if (over.length > 0) return; // a tap on the mute button isn't a start
            this.input.off(Phaser.Input.Events.POINTER_UP, start);
            this.input.keyboard?.off(Phaser.Input.Keyboard.Events.ANY_KEY_DOWN, onKey);
            this.registry.set(STARTED, true);

            playSfx(this, 'click2start');
            playMusic(this, 'menu_music');

            this.tweens.killTweensOf(prompt);
            this.tweens.add({
                targets: prompt,
                alpha: 0,
                scale: 1.3,
                duration: 250,
                onComplete: () => {
                    prompt.destroy();
                    this.showButtons(true);
                },
            });
        };

        // M is the mute shortcut, so it doesn't count as "any key".
        const onKey = (event: KeyboardEvent) => { if (event.key.toLowerCase() !== 'm') start(); };
        this.input.on(Phaser.Input.Events.POINTER_UP, start);
        this.input.keyboard?.on(Phaser.Input.Keyboard.Events.ANY_KEY_DOWN, onKey);
    }

    private showButtons(animate: boolean) {
        const { playY, secondY, thirdY } = TITLE.buttons;
        const buttons = [
            addButton(this, CENTER_X, playY, 'PLAY', () => this.handOffToGame(), 'primary'),
            addButton(this, CENTER_X, secondY, 'Instructions', () => goTo(this, 'Instructions')),
            addButton(this, CENTER_X, thirdY, 'Credits', () => goTo(this, 'Credits')),
        ];
        buttons.forEach((b) => b.setDepth(5));
        this.titleUi.push(...buttons);

        if (!animate) return;
        buttons.forEach((button, i) => {
            const y = button.y;
            button.setAlpha(0).setY(y + 40);
            this.tweens.add({ targets: button, alpha: 1, y, duration: 300, delay: i * 90, ease: 'Back.easeOut' });
        });
    }
}
