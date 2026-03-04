import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
    plugins: [react(), viteSingleFile()],
    base: './', // Essential for file:// protocol
    build: {
        target: 'esnext',
        assetsInlineLimit: 100000000, // Force inline everything
        chunkSizeWarningLimit: 100000000,
        cssCodeSplit: false, // Inline CSS
        brotliSize: false,
        rollupOptions: {
            output: {
                inlineDynamicImports: true,
            },
        },
    },
});
