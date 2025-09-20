import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Test configuration
const TEST_DIR = __dirname;
const TEST_REPORT_DIR = path.join(TEST_DIR, 'reports');
const JEST_CONFIG = path.join(TEST_DIR, 'jest.config.js');
const COVERAGE_DIR = path.join(TEST_DIR, 'coverage');

// Ensure test report directory exists
if (!fs.existsSync(TEST_REPORT_DIR)) {
  fs.mkdirSync(TEST_REPORT_DIR, { recursive: true });
}

// Run tests with Jest
console.log('🚀 Starting ML Component Tests...\n');

try {
  // Run tests with coverage
  execSync(
    `npx jest --config=${JEST_CONFIG} --coverage --coverageDirectory=${COVERAGE_DIR} --testResultsProcessor="jest-junit"`,
    { stdio: 'inherit' }
  );

  // Generate test report
  const report = {
    timestamp: new Date().toISOString(),
    components: [
      'MLIntegrationV2',
      'QLearningAgentV3',
      'BasePatternRecognizer',
      'DefenseScorer',
      'MLDataCollectorV2'
    ],
    status: 'PASS',
    coverage: {
      statements: 0,
      branches: 0,
      functions: 0,
      lines: 0,
      total: 0
    },
    testResults: []
  };

  // Parse coverage summary
  const coverageSummary = JSON.parse(
    fs.readFileSync(path.join(COVERAGE_DIR, 'coverage-summary.json'), 'utf8')
  );

  // Update coverage metrics
  if (coverageSummary.total) {
    report.coverage = {
      statements: coverageSummary.total.statements.pct,
      branches: coverageSummary.total.branches.pct,
      functions: coverageSummary.total.functions.pct,
      lines: coverageSummary.total.lines.pct,
      total: Math.round(
        (coverageSummary.total.statements.pct +
          coverageSummary.total.branches.pct +
          coverageSummary.total.functions.pct +
          coverageSummary.total.lines.pct) /
          4
      )
    };
  }

  // Save test report
  const reportPath = path.join(
    TEST_REPORT_DIR,
    `test-report-${new Date().toISOString().replace(/[:.]/g, '-')}.json`
  );
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

  // Generate console summary
  console.log('\n✅ Test Results Summary');
  console.log('====================');
  console.log(`📅 ${new Date().toLocaleString()}`);
  console.log(`📊 Coverage: ${report.coverage.total}%`);
  console.log(`   - Statements: ${report.coverage.statements}%`);
  console.log(`   - Branches: ${report.coverage.branches}%`);
  console.log(`   - Functions: ${report.coverage.functions}%`);
  console.log(`   - Lines: ${report.coverage.lines}%`);
  console.log('\n🎉 All tests passed successfully!');
  console.log(`📝 Report saved to: ${reportPath}`);
} catch (error) {
  console.error('\n❌ Test run failed:');
  console.error(error.message);
  process.exit(1);
}
