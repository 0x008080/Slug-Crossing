import Phaser from 'phaser';
import { BACKDROP, CENTER_X, COLORS, GROUND_Y, WIDTH } from './config';

export function textStyle(fontSize: number, color: string = COLORS.text): Phaser.Types.GameObjects.Text.TextStyle {
    return {
        fontFamily: 'Arial Black',
        fontSize,
        color,
        stroke: COLORS.stroke,
        strokeThickness: 8,
        align: 'center',
    };
}

/** Centered outlined text. */
export function addLabel(scene: Phaser.Scene, x: number, y: number, text: string, fontSize: number, color?: string) {
    return scene.add.text(x, y, text, textStyle(fontSize, color)).setOrigin(0.5);
}

/** A text button with a hover color that fires once when pressed. */
export function addButton(scene: Phaser.Scene, x: number, y: number, label: string, onPress: () => void, fontSize = 33) {
    const button = addLabel(scene, x, y, label, fontSize, COLORS.accent).setInteractive({ useHandCursor: true });

    button.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OVER, () => button.setColor(COLORS.hover));
    button.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => button.setColor(COLORS.accent));
    button.once(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, onPress);

    return button;
}

/** The sky and ground shared by every screen. The game scene scrolls them. */
export function addBackdrop(scene: Phaser.Scene) {
    const sky = scene.add.tileSprite(0, BACKDROP.skyY, WIDTH, GROUND_Y - BACKDROP.skyY, 'background').setOrigin(0);
    sky.tilePositionX = BACKDROP.skyStartX;

    const ground = scene.textures.exists('ground')
        ? scene.add.tileSprite(0, GROUND_Y, WIDTH, BACKDROP.groundHeight, 'ground').setOrigin(0)
        : undefined;

    return { sky, ground };
}

/** A title, a block of text and a Main Menu button: used by Credits and Instructions. */
export function buildInfoScreen(scene: Phaser.Scene, title: string, body: string, bodySize: number) {
    addBackdrop(scene);
    addLabel(scene, CENTER_X, 200, title, 33, COLORS.accent);
    addLabel(scene, CENTER_X, 500, body, bodySize);
    addButton(scene, CENTER_X, 800, 'Main Menu', () => scene.scene.start('MainMenu'));
}
