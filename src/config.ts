// Every layout value and gameplay tuning number lives here, so scenes never hard-code them.

/** Logical game size. The canvas is scaled to fit the window (portrait). */
export const WIDTH = 720;
export const HEIGHT = 1280;
export const CENTER_X = WIDTH / 2;

/** The y position of the walkable ground surface: the top edge of the ground texture. */
export const GROUND_Y = 850;

/** The background image is 2100x1080; this is the slice of it shown on screen. */
export const BACKDROP = {
  skyY: -156, // places the sky's horizon where the original layout had it
  skyStartX: 538, // initial horizontal tile offset into the sky texture
  groundHeight: 459, // height of ground.png
};

export const COLORS = {
  text: "#ffffff",
  accent: "#fcff33", // banana-slug yellow: text highlights
  stroke: "#000000",
  // UCSC navy and gold, for buttons
  navy: 0x003c6c,
  navyHover: 0x0b5794,
  gold: 0xfdc700,
  goldHover: 0xffdb4d,
  navyText: "#003c6c",
  goldText: "#fdc700",
};

/** Horizontal speed of everything on the ground, in px/s. The ground texture scrolls at the same rate. */
export const WORLD_SPEED = 90;

/** Sky parallax speed in px/s. */
export const SKY_SPEED = 15;

export const PLAYER = {
  scale: 2,
  homeX: 300, // where the player settles once the run starts
  // Jump: 56 px high, 1.05 s in the air. To clear a rock the student must stay above it while
  // both bodies' widths pass at WORLD_SPEED. With the bodies below, the window for timing the
  // jump is about 270 ms for the tallest rock and 330 ms for the smallest (60 fps simulation).
  // Changing the speed, jump or bodies changes that window: keep it comfortable.
  gravity: 406,
  jumpVelocity: -213,
  doubleJumpDelayMs: 500, // time after the first jump before the air jump is allowed
  recoverSpeed: 20, // px/s the player climbs back toward homeX after a knockback
  knockback: 100, // px lost when hitting a rock
  knockbackMs: 150,
  rollMs: 1100, // how long the roll animation plays after a rock hit
  // Physics body, in unscaled frame pixels (frames are 48x48; the character occupies x 3-28,
  // y 18-48). Covers the torso and feet, not the swinging arms, so near misses stay misses.
  body: { width: 12, height: 30, offsetX: 10, offsetY: 18 },
};

export const MEAN_SLUG = {
  scale: 1.25,
  chaseX: 100, // where it waits once the run starts
};

export const INTRO = {
  firstMessageMs: 2900,
  secondMessageDelayMs: 3000,
  secondMessageMs: 3000,
  catchUpMs: 600, // the mean slug settles from where the title screen left it
};

/** Delay ranges in ms between spawns, picked at random each time. */
export const SPAWN = {
  spawnX: WIDTH + 100,
  despawnX: -100,
  slugDelay: [3000, 12000] as [number, number],
  slugExtraSpeed: 20, // banana slugs crawl toward the player a little faster than the ground
  // Distance between rocks in px, so spacing stays fair if WORLD_SPEED changes.
  rockGap: [240, 640] as [number, number],
  // Rock hit area, as fractions of the image: the solid middle, not the transparent corners
  // or the jagged top. Bottom-aligned.
  rockBody: { width: 0.65, height: 0.65 },
  bushDelay: [3000, 20000] as [number, number],
  // Slugs and rocks come this many times as often as the ranges above (1 = as written).
  spawnRate: 2.25,
  // Wait before the first slug and first rock of a run, so it gets going right away.
  firstSlugDelay: [300, 800] as [number, number],
  firstRockDelay: [900, 1500] as [number, number],
};

export const ROCK_KEYS = ["rock_1", "rock_2", "rock_3"];
export const BUSH_KEYS = ["bush_1", "bush_2"];

export const SCORE_HUD = {
  x: CENTER_X,
  y: 200,
  bestY: 256, // "Best n" under the score; turns gold once this run beats it
  popScale: 1.35, // the score grows to this and back on each slug
  newBestY: 330, // the "NEW BEST!" flash mid-run
  hintY: 420, // first-run "Tap or Space to jump" prompt
};

export const TITLE = {
  logoY: 360,
  logoScale: 0.45,
  logoFloat: 14, // px the logo drifts up and down
  tapToStartY: 1040,
  bestY: 660, // "BEST n" under the logo; hidden until there's a score
  buttons: { playY: 960, secondY: 1075, thirdY: 1170 },
  slugDelay: [2500, 5000] as [number, number],
};

/** Buttons sit in the ground area, below the actors, where thumbs reach on a phone. */
export const BUTTON = {
  primary: { width: 340, height: 96, fontSize: 42 },
  secondary: { width: 300, height: 74, fontSize: 28 },
  radius: 22,
  border: 5,
  backY: 1060, // the single Main Menu button on the other screens
};

export const AUDIO = {
  musicVolume: 0.025,
  sfxVolume: 0.025,
};

/** Fade to and from black between screens. */
export const FADE_MS = 250;

/** The speaker button in the top-right corner of every screen. */
export const MUTE_BUTTON = {
  x: WIDTH - 40,
  y: 40,
  radius: 19,
  iconScale: 0.11,
  hitSize: 76, // tap area stays larger than the drawn button, so it's easy to hit on a phone
};

/** Sits just left of the mute button, same look. P or Esc also pauses. */
export const PAUSE_BUTTON = {
  x: MUTE_BUTTON.x - MUTE_BUTTON.hitSize,
  y: MUTE_BUTTON.y,
};

export const GAME_OVER = {
  panel: { y: 490, width: 560, height: 400, radius: 28 },
  titleY: 360,
  scoreLabelY: 440,
  scoreY: 515,
  bestY: 615,
  countMsPerPoint: 80, // the score counts up from 0...
  countMaxMs: 1200, // ...taking at most this long
};

/** Title-screen night atmosphere: twinkling stars, a vignette, and the mean slug's lunges. */
export const NIGHT = {
  sparkleScale: 0.45, // sparkle texture is 64px; 0.45 matches the largest painted stars
  twinkleDelay: [250, 700] as [number, number],
  twinkleMs: 900,
  vignetteInner: 0.35, // fraction of the screen width left untouched in the middle
  vignetteAlpha: 0.55, // darkness at the corners
  lungeDelay: [3500, 7000] as [number, number],
  lungeDistance: 70,
  hopHeight: 70, // the student hops when the mean slug lunges
};
