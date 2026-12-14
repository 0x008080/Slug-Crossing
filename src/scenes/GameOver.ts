import Phaser from 'phaser';
import { CENTER_X } from '../config';
import { addBackdrop, addButton, addLabel } from '../ui';

export class GameOver extends Phaser.Scene {
    private score = 0;

    constructor() {
        super('GameOver');
    }

    init(data: { score?: number }) {
        this.score = data.score ?? 0;
    }

    create() {
        addBackdrop(this);
        addLabel(this, CENTER_X, 384, 'Game Over', 64);
        addLabel(this, CENTER_X, 484, `Final Score ${this.score}`, 48);
        addButton(this, CENTER_X, 700, 'Main Menu', () => this.scene.start('MainMenu'), 38);
    }
}
