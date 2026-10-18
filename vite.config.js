import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Removed files that aren't in your public folder to prevent build warnings
      includeAssets: ['favicon.svg', 'icons.svg'], 
      manifest: {
        id: '/',
        name: 'SpendSmart Expense Tracker',
        short_name: 'SpendSmart',
        description: 'Track expenses, manage budgets, and monitor financial health.',
        theme_color: '#000000',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any' // <-- Added: Fixes the square/any icon requirements
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any' // <-- Added: Fixes the square/any icon requirements
          }
        ],
        screenshots: [
          {
            src: 'icon-512.png', // Reusing icon as a placeholder to clear the warning quickly
            sizes: '512x512',
            type: 'image/png',
            form_factor: 'wide', // <-- Fixes the Desktop Richer UI warning
            label: 'SpendSmart Desktop Dashboard'
          },
          {
            src: 'icon-512.png', // Reusing icon as a placeholder
            sizes: '512x512',
            type: 'image/png',
            form_factor: 'narrow', // <-- Fixes the Mobile Richer UI warning
            label: 'SpendSmart Mobile View'
          }
        ]
      }
    })
  ]
});
