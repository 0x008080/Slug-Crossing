import Phaser from 'phaser';

/** Loads the one image the Preloader needs to draw itself. */
export class Boot extends Phaser.Scene {
    constructor() {
        super('Boot');
    }

    preload() {
        this.load.image('background', 'assets/backg.png');
    }

    create() {
        this.scene.start('Preloader');
    }
}
