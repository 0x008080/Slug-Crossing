import { defineConfig } from 'vite';

export default defineConfig({
    base: './',
    server: {
        port: 5173,
        strictPort: true,
        // Listen on all interfaces, so the port can be forwarded out of the dev container.
        host: true,
        // The project is bind-mounted from the host, where file-change events don't reach
        // the container: poll instead, or edits never trigger a reload.
        watch: { usePolling: true, interval: 300 },
    },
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
