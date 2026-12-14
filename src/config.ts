// Every layout value and gameplay tuning number lives here, so scenes never hard-code them.

/** Logical game size. The canvas is scaled to fit the window (portrait). */
export const WIDTH = 720;
export const HEIGHT = 1280;
export const CENTER_X = WIDTH / 2;

/** The y position of the walkable ground surface: the top edge of the ground texture. */
export const GROUND_Y = 850;

/** The background image is 2100x1080; this is the slice of it shown on screen. */
export const BACKDROP = {
    skyY: -156,          // places the sky's horizon where the original layout had it
    skyStartX: 538,      // initial horizontal tile offset into the sky texture
    groundHeight: 459,   // height of ground.png
};

export const COLORS = {
    text: '#ffffff',
    accent: '#fcff33',   // banana-slug yellow: buttons and highlights
    hover: '#6d7fe9',
    stroke: '#000000',
};

/** Horizontal speed of everything on the ground, in px/s. The ground texture scrolls at the same rate. */
export const WORLD_SPEED = 180;

/** Sky parallax speed in px/s. */
export const SKY_SPEED = 15;

export const PLAYER = {
    scale: 2,
    introX: 100,          // where the player runs in place during the intro
    homeX: 300,           // where the player settles once the run starts
    gravity: 300,
    jumpVelocity: -215,
    doubleJumpDelayMs: 500, // time after the first jump before the air jump is allowed
    recoverSpeed: 20,      // px/s the player climbs back toward homeX after a knockback
    knockback: 100,        // px lost when hitting a rock
    knockbackMs: 150,
    rollMs: 1100,          // how long the roll animation plays after a rock hit
    // Physics body, in unscaled frame pixels (frames are 48x48; the character occupies x 3-28, y 18-48)
    body: { width: 22, height: 30, offsetX: 5, offsetY: 18 },
};

export const MEAN_SLUG = {
    scale: 1.25,
    introX: -100,         // off screen during the intro
    chaseX: 100,          // where it waits once the run starts
};

export const INTRO = {
    firstMessageMs: 2900,
    secondMessageDelayMs: 3000,
    secondMessageMs: 3000,
    enterMs: 2000,         // player and mean slug slide into position
};

/** Delay ranges in ms between spawns, picked at random each time. */
export const SPAWN = {
    spawnX: WIDTH + 100,
    despawnX: -100,
    slugDelay: [3000, 12000] as [number, number],
    slugExtraSpeed: 20,   // banana slugs crawl toward the player a little faster than the ground
    rockDelay: [1000, 5500] as [number, number],
    bushDelay: [3000, 20000] as [number, number],
};

export const ROCK_KEYS = ['rock_1', 'rock_2', 'rock_3'];
export const BUSH_KEYS = ['bush_1', 'bush_2'];

export const SCORE_HUD = { x: CENTER_X, y: 200 };
