import {defineConfig} from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  workers: 1,
  use: {
    baseURL,
    browserName: 'chromium',
    reducedMotion: 'reduce',
    launchOptions: {args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']},
  },
  webServer: {
    command: 'python3 -m http.server 4173 --bind 127.0.0.1 --directory sites/tech/build',
    stderr: 'ignore',
    url: baseURL,
  },
});
