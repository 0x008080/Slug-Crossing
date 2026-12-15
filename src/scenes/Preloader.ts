import Phaser from 'phaser';
import { CENTER_X, HEIGHT } from '../config';
import { addBackdrop, goTo } from '../ui';

const BAR_WIDTH = 468;
const BAR_HEIGHT = 32;

export class Preloader extends Phaser.Scene {
    constructor() {
        super('Preloader');
    }

    init() {
        addBackdrop(this);

        const y = HEIGHT / 2;
        this.add.rectangle(CENTER_X, y, BAR_WIDTH, BAR_HEIGHT).setStrokeStyle(1, 0xffffff);
        const bar = this.add.rectangle(CENTER_X - BAR_WIDTH / 2 + 2, y, 4, BAR_HEIGHT - 4, 0xffffff).setOrigin(0, 0.5);

        this.load.on(Phaser.Loader.Events.PROGRESS, (progress: number) => {
            bar.width = 4 + (BAR_WIDTH - 8) * progress;
        });
    }

    preload() {
        this.load.setPath('assets');

        this.load.atlas('player', 'player/playersheet.png', 'JSON/player.json');
        this.load.atlas('slug', 'slug.png', 'JSON/slug.json');
        this.load.atlas('mean_slug', 'mean_slug.png', 'JSON/mean_slug.json');
        this.load.atlas('bird', 'obstacles/bird.png', 'JSON/bird.json');

        this.load.image('logo', 'slug-crossing.png');
        this.load.image('ground', 'ground.png');
        this.load.image('star', 'star.png');

        this.load.image('rock_1', 'obstacles/rock1.png');
        this.load.image('rock_2', 'obstacles/rock2.png');
        this.load.image('rock_3', 'obstacles/rock3.png');
        this.load.image('bush_1', 'obstacles/bush1.png');
        this.load.image('bush_2', 'obstacles/bush2.png');

        this.load.image('icon_sound', 'audio.png');
        this.load.image('icon_muted', 'mute.png');

        this.load.audio('menu_music', 'audio/menu_music.flac');
        this.load.audio('bg_music', 'audio/bg_music.flac');
        this.load.audio('score', 'audio/score.wav');
        this.load.audio('damage', 'audio/damage.wav');
        this.load.audio('end_screen_music', 'audio/end_screen_music.flac');
        this.load.audio('click2start', 'audio/click2start.wav');
        this.load.audio('blip', 'audio/blip.mp3');
    }

    create() {
        // The character art is pixel art shown at 1.25-2x: keep it crisp instead of blurred.
        for (const key of ['player', 'slug', 'mean_slug', 'bird', 'bush_1', 'bush_2', 'icon_sound', 'icon_muted']) {
            this.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
        }

        const anim = (key: string, texture: string, prefix: string, end: number) =>
            this.anims.create({
                key,
                frames: this.anims.generateFrameNames(texture, { prefix, start: 1, end }),
                frameRate: 10,
                repeat: -1,
            });

        anim('running', 'player', 'run', 6);
        anim('jumping', 'player', 'jump', 6);
        anim('rolling', 'player', 'roll', 6);
        anim('slugwalk', 'slug', 'slug', 4);
        anim('meanslugrunning', 'mean_slug', 'meanslug_', 3);
        anim('birdfly', 'bird', 'bird', 4);

        goTo(this, 'MainMenu');
    }
}
