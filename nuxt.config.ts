// https://nuxt.com/docs/api/configuration/nuxt-config
import { nodePolyfills } from 'vite-plugin-node-polyfills'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  ssr: false,
  runtimeConfig: {
    public: {
      firebaseApiKey: process.env.NUXT_PUBLIC_FIREBASE_API_KEY || '',
      firebaseAuthDomain: process.env.NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
      firebaseProjectId: process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID || '',
      firebaseStorageBucket: process.env.NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
      firebaseMessagingSenderId: process.env.NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
      firebaseAppId: process.env.NUXT_PUBLIC_FIREBASE_APP_ID || '',
      web3authClientId: process.env.NUXT_PUBLIC_WEB3AUTH_CLIENT_ID || '',
      web3authVerifier: process.env.NUXT_PUBLIC_WEB3AUTH_VERIFIER || '',
    }
  },
  vite: {
    plugins: [
      nodePolyfills({
        include: ['buffer', 'stream', 'crypto'],
        globals: {
          Buffer: true,
          global: true,
          process: true,
        },
      }),
    ],
    define: {
      'process.env': {},
      global: 'globalThis',
    },
    resolve: {
      alias: {
        stream: 'stream-browserify',
        buffer: 'buffer',
      }
    },
    optimizeDeps: {
      include: ['buffer', 'stream-browserify'],
      esbuildOptions: {
        define: {
          global: 'globalThis'
        }
      }
    }
  },
  app: {
    head: {
      title: 'Web3Auth Firebase Auth',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
    }
  }
})
