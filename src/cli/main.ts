import { report } from './report.ts';

try {
  console.log(report(process.argv.slice(2), Date.now()));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
