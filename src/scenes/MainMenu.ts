import Phaser from 'phaser';
import { CENTER_X, GROUND_Y, PLAYER } from '../config';
import { addBackdrop, addButton } from '../ui';

export class MainMenu extends Phaser.Scene {
    constructor() {
        super('MainMenu');
    }

    create() {
        addBackdrop(this);

        const logo = this.add.image(CENTER_X, 275, 'logo').setScale(0.35);
        this.tweens.add({
            targets: logo,
            y: '+=50',
            duration: 2000,
            ease: 'Bounce',
            yoyo: true,
            repeat: -1,
        });

        this.add.image(PLAYER.introX, GROUND_Y, 'idle_player').setOrigin(0.5, 1).setScale(1.75);

        addButton(this, CENTER_X, 550, 'Play', () => this.scene.start('Game'));
        addButton(this, CENTER_X, 600, 'Credits', () => this.scene.start('Credits'));
        addButton(this, CENTER_X, 650, 'Instructions', () => this.scene.start('Instructions'));
    }
}
