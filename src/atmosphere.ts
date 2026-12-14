import Phaser from 'phaser';
import { BACKDROP, HEIGHT, NIGHT, WIDTH } from './config';
import { SKY_STARS } from './skyStars';

const SPARKLE = 'fx_sparkle';
const VIGNETTE = 'fx_vignette';
const SKY_TEXTURE_WIDTH = 2100;

/** A soft four-point sparkle, drawn once, to match the stars painted in the sky. */
function ensureSparkleTexture(scene: Phaser.Scene) {
    if (scene.textures.exists(SPARKLE)) return;
    const size = 64;
    const c = size / 2;
    const texture = scene.textures.createCanvas(SPARKLE, size, size)!;
    const ctx = texture.getContext();

    const glow = ctx.createRadialGradient(c, c, 0, c, c, c);
    glow.addColorStop(0, 'rgba(255,255,255,0.9)');
    glow.addColorStop(0.25, 'rgba(255,255,255,0.25)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    // Four points with concave sides, like the painted stars.
    const pinch = 4;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(c, 0);
    ctx.quadraticCurveTo(c + pinch, c - pinch, size, c);
    ctx.quadraticCurveTo(c + pinch, c + pinch, c, size);
    ctx.quadraticCurveTo(c - pinch, c + pinch, 0, c);
    ctx.quadraticCurveTo(c - pinch, c - pinch, c, 0);
    ctx.fill();

    texture.refresh();
}

/**
 * Makes the stars painted into the sky twinkle: a sparkle flares over a random star every so
 * often. The sparkles follow the sky as it scrolls; call the returned `update` from update().
 */
export function addTwinkles(scene: Phaser.Scene, sky: Phaser.GameObjects.TileSprite) {
    ensureSparkleTexture(scene);

    const sparkles = SKY_STARS.map(([, , size]) =>
        scene.add.image(0, 0, SPARKLE)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setAlpha(0)
            .setScale(size * NIGHT.sparkleScale)
            .setDepth(0.5));

    const twinkle = () => {
        scene.time.delayedCall(Phaser.Math.Between(...NIGHT.twinkleDelay), () => {
            // Only flare stars that are on screen, so every twinkle is seen.
            const visible = sparkles.filter((s) => s.x > 0 && s.x < WIDTH);
            const sparkle = Phaser.Utils.Array.GetRandom(visible);
            if (sparkle && !scene.tweens.isTweening(sparkle)) {
                const base = sparkle.scale;
                scene.tweens.add({
                    targets: sparkle,
                    alpha: { from: 0, to: 0.9 },
                    scale: { from: base * 0.5, to: base * 1.4 },
                    duration: NIGHT.twinkleMs / 2,
                    ease: 'Sine.easeOut',
                    yoyo: true,
                    onComplete: () => sparkle.setScale(base),
                });
            }
            twinkle();
        });
    };
    twinkle();

    // Keep each sparkle on its painted star as the sky's texture scrolls (and wraps).
    const update = () => {
        SKY_STARS.forEach(([x, y], i) => {
            const screenX = Phaser.Math.Wrap(x - sky.tilePositionX, -40, SKY_TEXTURE_WIDTH - 40);
            sparkles[i].setPosition(screenX, y + BACKDROP.skyY);
        });
    };
    return { update, sparkles };
}

/**
 * Darkens the edges of the screen. Drawn as a texture rather than a camera filter so it works
 * in Canvas too, and so it can sit under the buttons and logo instead of over everything.
 */
export function addVignette(scene: Phaser.Scene, depth: number) {
    if (!scene.textures.exists(VIGNETTE)) {
        const texture = scene.textures.createCanvas(VIGNETTE, WIDTH, HEIGHT)!;
        const ctx = texture.getContext();
        // An ellipse stretched to the portrait screen: draw a circle, scaled vertically.
        const stretch = HEIGHT / WIDTH;
        ctx.save();
        ctx.scale(1, stretch);
        const cx = WIDTH / 2;
        const cy = HEIGHT / 2 / stretch;
        const shade = ctx.createRadialGradient(cx, cy, WIDTH * NIGHT.vignetteInner, cx, cy, WIDTH * 0.75);
        shade.addColorStop(0, 'rgba(8,0,24,0)');
        shade.addColorStop(1, `rgba(8,0,24,${NIGHT.vignetteAlpha})`);
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, WIDTH, HEIGHT / stretch);
        ctx.restore();
        texture.refresh();
    }
    return scene.add.image(0, 0, VIGNETTE).setOrigin(0).setDepth(depth);
}
