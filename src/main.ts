import Phaser from 'phaser';
import { HEIGHT, SKY_SPEED, WIDTH, WORLD_SPEED } from './config';
import { Boot } from './scenes/Boot';
import { Preloader } from './scenes/Preloader';
import { MainMenu } from './scenes/MainMenu';
import { Credits } from './scenes/Credits';
import { Instructions } from './scenes/Instructions';
import { Game } from './scenes/Game';
import { GameOver } from './scenes/GameOver';
import { Pause } from './scenes/Pause';

// The page around the game scrolls its sky and ground at the game's speeds (see style.css).
document.documentElement.style.setProperty('--world-speed', String(WORLD_SPEED));
document.documentElement.style.setProperty('--sky-speed', String(SKY_SPEED));

const game = new Phaser.Game({
    type: Phaser.AUTO,
    backgroundColor: '#028af8',
    roundPixels: true,
    scale: {
        parent: 'game-container',
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: WIDTH,
        height: HEIGHT,
    },
    physics: {
        default: 'arcade',
        // Add ?debug to the URL to draw every hitbox.
        arcade: { debug: new URLSearchParams(location.search).has('debug') },
    },
    scene: [Boot, Preloader, MainMenu, Credits, Instructions, Game, GameOver, Pause],
});

// Handy for poking at the game from the browser console while developing.
if (import.meta.env.DEV) {
    (window as unknown as { game: Phaser.Game }).game = game;
}
