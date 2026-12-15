import Phaser from 'phaser';
import { CENTER_X, FADE_MS, HEIGHT, TITLE, WIDTH } from '../config';
import { stopMusic } from '../audio';
import { addButton, addLabel, addMuteButton, addPauseButton } from '../ui';

/**
 * Drawn over the paused Game scene. Game pauses itself and launches this; Resume hands control back.
 * A paused scene gets no input, so everything clickable while paused lives here.
 */
export class Pause extends Phaser.Scene {
    constructor() {
        super('Pause');
    }

    create() {
        this.input.enabled = true;
        this.add.rectangle(0, 0, WIDTH, HEIGHT, 0x080018, 0.6).setOrigin(0);
        addLabel(this, CENTER_X, 520, 'Paused', 72);

        addButton(this, CENTER_X, TITLE.buttons.playY, 'Resume', () => this.resumeGame(), 'primary');
        addButton(this, CENTER_X, TITLE.buttons.secondY, 'Main Menu', () => this.quitToMenu());
        addPauseButton(this, 'play', () => this.resumeGame());
        addMuteButton(this);

        const keys = this.input.keyboard;
        for (const key of ['P', 'ESC', 'SPACE']) {
            keys?.on(Phaser.Input.Keyboard.Events.KEY_DOWN + key, () => this.resumeGame());
        }
    }

    private resumeGame() {
        if (!this.input.enabled) return;
        this.input.enabled = false;
        this.sound.resumeAll();
        document.body.classList.add('scrolling');
        this.scene.resume('Game');
        this.scene.stop();
    }

    private quitToMenu() {
        if (!this.input.enabled) return;
        this.input.enabled = false;
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
            stopMusic();
            this.scene.stop('Game');
            this.scene.start('MainMenu');
        });
        this.cameras.main.fadeOut(FADE_MS, 0, 0, 0);
    }
}
