import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { defineConfig } from 'cypress';

const run = promisify(execFile);

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    supportFile: false,
    video: false,
    screenshotOnRunFailure: false,
    viewportWidth: 375,
    viewportHeight: 800,
    setupNodeEvents(on) {
      on('task', {
        /** A session for one of the API's made-up people, as "name=value". */
        async session(who: string) {
          const args = ['run', '-s', 'dev:session', '--', who];
          const { stdout } = await run('npm', args, {
            cwd: process.env.API_DIR ?? '../lscs-docs-api',
          });
          return stdout.trim();
        },
      });
    },
  },
});
