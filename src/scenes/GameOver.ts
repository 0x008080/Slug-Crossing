import Phaser from 'phaser';
import { CENTER_X, COLORS, GAME_OVER, TITLE } from '../config';
import { playMusic } from '../audio';
import { recordScore } from '../storage';
import { addBackdrop, addButton, addLabel, addMuteButton, addPanel, enterScene, goTo } from '../ui';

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
        playMusic(this, 'end_screen_music');
        addBackdrop(this);

        const { panel } = GAME_OVER;
        addPanel(this, CENTER_X, panel.y, panel.width, panel.height, panel.radius);
        addLabel(this, CENTER_X, GAME_OVER.titleY, 'Game Over', 64);
        addLabel(this, CENTER_X, GAME_OVER.scoreLabelY, 'SCORE', 28, COLORS.accent);
        const scoreText = addLabel(this, CENTER_X, GAME_OVER.scoreY, '0', 96);

        const { best, isNewBest } = recordScore(this.score);
        const showBest = () => {
            if (isNewBest) {
                const banner = addLabel(this, CENTER_X, GAME_OVER.bestY, 'NEW BEST!', 44, COLORS.accent).setScale(0.4);
                this.tweens.chain({
                    targets: banner,
                    tweens: [
                        { scale: 1, duration: 260, ease: 'Back.easeOut' },
                        { scale: 1.12, duration: 500, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 },
                    ],
                });
            } else if (best > 0) {
                addLabel(this, CENTER_X, GAME_OVER.bestY, `Best ${best}`, 32);
            }
        };

        // Count the score up from 0, then reveal the best.
        const counter = { value: 0 };
        this.tweens.add({
            targets: counter,
            value: this.score,
            duration: Math.max(1, Math.min(this.score * GAME_OVER.countMsPerPoint, GAME_OVER.countMaxMs)),
            ease: 'Quad.easeOut',
            onUpdate: () => scoreText.setText(String(Math.round(counter.value))),
            onComplete: () => {
                scoreText.setText(String(this.score));
                this.tweens.add({ targets: scoreText, scale: 1.15, duration: 120, yoyo: true });
                showBest();
                // Only now, so Space mashed while getting caught doesn't skip straight into a new run.
                this.input.keyboard?.once(Phaser.Input.Keyboard.Events.KEY_DOWN + 'SPACE', playAgain);
                this.input.keyboard?.once(Phaser.Input.Keyboard.Events.KEY_DOWN + 'ENTER', playAgain);
            },
        });

        const playAgain = () => goTo(this, 'Game');
        addButton(this, CENTER_X, TITLE.buttons.playY, 'Play Again', playAgain, 'primary');
        addButton(this, CENTER_X, TITLE.buttons.secondY, 'Main Menu', () => goTo(this, 'MainMenu'));
        addMuteButton(this);
    }
}
