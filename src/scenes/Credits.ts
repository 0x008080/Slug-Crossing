import Phaser from 'phaser';
import { buildInfoScreen } from '../ui';

const CREDITS = [
    'Gameplay Programming', 'Christian Perez', '',
    'Art Design', 'Kayla Garcia', '',
    'Sound Design', 'Jalen Suwa',
].join('\n');

export class Credits extends Phaser.Scene {
    constructor() {
        super('Credits');
    }

    create() {
        buildInfoScreen(this, 'Credits', CREDITS, 25);
    }
}
