import { exec } from 'child_process';
import path from 'path';

const environments = ['dev', 'qa', 'prod']; // list your environments here

async function runEnvTests(env) {
  return new Promise((resolve, reject) => {
    console.log(`\n✅ Running tests for environment: ${env}\n`);

    // Construct the command
    const cmd = process.platform === 'win32' 
      ? `set TEST_ENV=${env} && npx playwright test` 
      : `TEST_ENV=${env} npx playwright test`;

    const testProcess = exec(cmd, { cwd: path.resolve('.') });

    testProcess.stdout.on('data', (data) => {
      process.stdout.write(data);
    });

    testProcess.stderr.on('data', (data) => {
      process.stderr.write(data);
    });

    testProcess.on('close', (code) => {
      if (code === 0) {
        console.log(`\n✅ Tests completed successfully for environment: ${env}\n`);
        resolve();
      } else {
        console.log(`\n❌ Tests failed for environment: ${env} (Exit code: ${code})\n`);
        reject(new Error(`Tests failed for environment: ${env}`));
      }
    });
  });
}

(async () => {
  for (const env of environments) {
    try {
      await runEnvTests(env);
    } catch (error) {
      console.error(error.message);
      // continue to next environment even if one fails
    }
  }

  console.log('\n🎯 All environment runs completed.\n');
})();
