import Phaser from 'phaser';
import { AUDIO } from './config';
import { loadNumber, saveNumber } from './storage';

// The Sound Manager outlives scenes, so one looping track can carry across screens.
let music: Phaser.Sound.BaseSound | undefined;

/** Loops `key`. Does nothing if that track is already playing, so menus can call it freely. */
export function playMusic(scene: Phaser.Scene, key: string) {
    if (music?.key === key && music.isPlaying) return;
    stopMusic();
    music = scene.sound.add(key, { loop: true, volume: AUDIO.musicVolume });

    // Before the first tap or click the browser keeps audio locked; start once it opens.
    if (scene.sound.locked) {
        const track = music;
        scene.sound.once(Phaser.Sound.Events.UNLOCKED, () => { if (music === track) track.play(); });
    } else {
        music.play();
    }
}

/** Fades the current track to silence. The next playMusic() or stopMusic() call stops it. */
export function fadeOutMusic(scene: Phaser.Scene, ms: number) {
    if (music) scene.tweens.add({ targets: music, volume: 0, duration: ms });
}

export function stopMusic() {
    music?.stop();
    music?.destroy();
    music = undefined;
}

export function playSfx(scene: Phaser.Scene, key: string) {
    if (scene.sound.locked) return; // don't queue up a burst of effects for later
    scene.sound.play(key, { volume: AUDIO.sfxVolume });
}

/** Applies the mute setting saved from the last visit. Call once at boot. */
export function restoreMute(scene: Phaser.Scene) {
    scene.sound.mute = loadNumber('muted') === 1;
}

export function toggleMute(scene: Phaser.Scene) {
    scene.sound.mute = !scene.sound.mute;
    saveNumber('muted', scene.sound.mute ? 1 : 0);
    return scene.sound.mute;
}
