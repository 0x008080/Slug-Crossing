import { defineConfig } from 'vite';

export default defineConfig({
    base: './',
    // host: true listens on all interfaces, so the port can be forwarded out of the dev container.
    server: { port: 5173, strictPort: true, host: true },
    build: {
        chunkSizeWarningLimit: 1600,
        rollupOptions: {
            output: {
                // Phaser in its own chunk, so game-code changes don't bust its cache.
                manualChunks(id) {
                    if (id.includes('node_modules/phaser')) return 'phaser';
                },
            },
        },
    },
});
