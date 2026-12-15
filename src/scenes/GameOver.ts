import Phaser from 'phaser';
import { BUTTON, CENTER_X } from '../config';
import { recordScore } from '../storage';
import { addBackdrop, addButton, addLabel, addMuteButton, enterScene, goTo } from '../ui';

export class GameOver extends Phaser.Scene {
    private score = 0;

    constructor() {
        super('GameOver');
    }

    init(data: { score?: number }) {
        this.score = data.score ?? 0;
    }

    create() {
        enterScene(this);
        addBackdrop(this);
        addLabel(this, CENTER_X, 384, 'Game Over', 64);
        addLabel(this, CENTER_X, 484, `Final Score ${this.score}`, 48);

        const { best, isNewBest } = recordScore(this.score);
        if (isNewBest) {
            const banner = addLabel(this, CENTER_X, 570, 'NEW BEST!', 44, '#fdc700');
            this.tweens.add({
                targets: banner,
                scale: 1.12,
                duration: 500,
                ease: 'Sine.easeInOut',
                yoyo: true,
                repeat: -1,
            });
        } else if (best > 0) {
            addLabel(this, CENTER_X, 565, `Best ${best}`, 32);
        }

        addButton(this, CENTER_X, BUTTON.backY, 'Main Menu', () => goTo(this, 'MainMenu'));
        addMuteButton(this);
    }
}
