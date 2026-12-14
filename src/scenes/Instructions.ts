import Phaser from 'phaser';
import { buildInfoScreen } from '../ui';

const INSTRUCTIONS = [
    'Collect Banana Slugs on your way to class', '',
    'avoid the ROCKS', '',
    'by TAPPING (mobile) or CLICKING (desktop)', '',
    'on the screen',
].join('\n');

export class Instructions extends Phaser.Scene {
    constructor() {
        super('Instructions');
    }

    create() {
        buildInfoScreen(this, 'Instructions', INSTRUCTIONS, 27);
    }
}
