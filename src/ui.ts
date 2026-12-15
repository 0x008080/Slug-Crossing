import Phaser from 'phaser';
import { BACKDROP, BUTTON, CENTER_X, COLORS, FADE_MS, GROUND_Y, MUTE_BUTTON, SKY_SPEED, WIDTH, WORLD_SPEED } from './config';
import { playSfx, toggleMute } from './audio';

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

type ButtonSize = 'primary' | 'secondary';

/**
 * A rounded navy-and-gold button. The primary one is filled gold to stand out.
 * Pressing it plays a blip, squashes it briefly, then calls `onPress` once.
 */
export function addButton(scene: Phaser.Scene, x: number, y: number, label: string, onPress: () => void, size: ButtonSize = 'secondary') {
    const { width, height, fontSize } = BUTTON[size];
    const primary = size === 'primary';
    const fill = primary ? COLORS.gold : COLORS.navy;
    const fillHover = primary ? COLORS.goldHover : COLORS.navyHover;
    const edge = primary ? COLORS.navy : COLORS.gold;

    const bg = scene.add.graphics();
    const draw = (color: number) => {
        bg.clear();
        bg.fillStyle(0x000000, 0.35).fillRoundedRect(-width / 2 + 4, -height / 2 + 6, width, height, BUTTON.radius);
        bg.fillStyle(color, 1).fillRoundedRect(-width / 2, -height / 2, width, height, BUTTON.radius);
        bg.lineStyle(BUTTON.border, edge, 1).strokeRoundedRect(-width / 2, -height / 2, width, height, BUTTON.radius);
    };
    draw(fill);

    const text = scene.add.text(0, 0, label, {
        fontFamily: 'Arial Black',
        fontSize,
        color: primary ? COLORS.navyText : COLORS.goldText,
    }).setOrigin(0.5);

    const button = scene.add.container(x, y, [bg, text])
        .setSize(width, height)
        .setInteractive({ useHandCursor: true });

    button.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OVER, () => draw(fillHover));
    button.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => draw(fill));
    button.once(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
        button.disableInteractive();
        playSfx(scene, 'blip');
        scene.tweens.add({
            targets: button,
            scale: 0.92,
            duration: 70,
            yoyo: true,
            onComplete: onPress,
        });
    });

    return button;
}

/**
 * The speaker toggle in the top-right corner. Click or tap it, or press M.
 * The setting is saved, so it carries across screens and visits.
 */
export function addMuteButton(scene: Phaser.Scene) {
    const { x, y, radius, iconScale, hitSize } = MUTE_BUTTON;
    const backing = scene.add.circle(0, 0, radius, 0xffffff, 0.85).setStrokeStyle(2, COLORS.navy);
    const icon = scene.add.image(0, 0, scene.sound.mute ? 'icon_muted' : 'icon_sound').setScale(iconScale);

    const button = scene.add.container(x, y, [backing, icon])
        .setSize(hitSize, hitSize)
        .setDepth(20)
        .setInteractive({ useHandCursor: true });

    const toggle = () => {
        const muted = toggleMute(scene);
        icon.setTexture(muted ? 'icon_muted' : 'icon_sound');
        scene.tweens.add({ targets: button, scale: 0.88, duration: 60, yoyo: true });
    };

    button.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, toggle);
    scene.input.keyboard?.on(Phaser.Input.Keyboard.Events.KEY_DOWN + 'M', toggle);

    return button;
}

/**
 * Call at the top of each scene's create(): re-enables input and fades in from black.
 * Pass `fade = false` when the previous screen handed over without fading out.
 */
export function enterScene(scene: Phaser.Scene, fade = true) {
    scene.input.enabled = true;
    if (fade) scene.cameras.main.fadeIn(FADE_MS, 0, 0, 0);
}

/** Fades to black, then switches screens. Input is off during the fade, and repeat calls are ignored. */
export function goTo(scene: Phaser.Scene, key: string, data?: object) {
    const camera = scene.cameras.main;
    if (!scene.input.enabled) return; // already leaving
    scene.input.enabled = false;
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => scene.scene.start(key, data));
    camera.fadeOut(FADE_MS, 0, 0, 0);
}

export type Backdrop = {
    sky: Phaser.GameObjects.TileSprite;
    ground?: Phaser.GameObjects.TileSprite;
};

/**
 * The sky and ground shared by every screen. Pass `scrolling` for screens that call
 * scrollBackdrop(), so the page around the game scrolls with it (and stays still otherwise).
 */
export function addBackdrop(scene: Phaser.Scene, scrolling = false): Backdrop {
    document.body.classList.toggle('scrolling', scrolling);

    const sky = scene.add.tileSprite(0, BACKDROP.skyY, WIDTH, GROUND_Y - BACKDROP.skyY, 'background').setOrigin(0);
    sky.tilePositionX = BACKDROP.skyStartX;

    const ground = scene.textures.exists('ground')
        ? scene.add.tileSprite(0, GROUND_Y, WIDTH, BACKDROP.groundHeight, 'ground').setOrigin(0)
        : undefined;

    return { sky, ground };
}

/** Scrolls the backdrop as if running: call from update(). */
export function scrollBackdrop({ sky, ground }: Backdrop, delta: number) {
    const dt = delta / 1000;
    sky.tilePositionX += SKY_SPEED * dt;
    if (ground) ground.tilePositionX += WORLD_SPEED * dt;
}

/** The star burst shown when a banana slug is collected. */
export function addSparkles(scene: Phaser.Scene) {
    return scene.add.particles(0, 0, 'star', {
        speed: 200,
        scale: { start: 1, end: 0 },
        blendMode: Phaser.BlendModes.ADD,
        emitting: false,
    }).setDepth(3);
}

/** A title, a block of text and a Main Menu button: used by Credits and Instructions. */
export function buildInfoScreen(scene: Phaser.Scene, title: string, body: string, bodySize: number) {
    enterScene(scene);
    addBackdrop(scene);
    addLabel(scene, CENTER_X, 200, title, 33, COLORS.accent);
    addLabel(scene, CENTER_X, 500, body, bodySize);
    addButton(scene, CENTER_X, BUTTON.backY, 'Main Menu', () => goTo(scene, 'MainMenu'));
    addMuteButton(scene);
}
