import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createCodeReview } from '../../server/src/services/reviewService.js';
import { ReviewResponseSchema } from '../../shared/reviewSchema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runEvaluations() {
  const fixturesPath = path.resolve(__dirname, '../fixtures/coreFixtures.json');
  const fixtures = JSON.parse(fs.readFileSync(fixturesPath, 'utf8'));

  console.log('='.repeat(78));
  console.log(' C4 EVALUATION SUITE: 8 Core Beginner Pedagogical Fixtures');
  console.log(` Date: ${new Date().toISOString()}`);
  console.log(` Mode: ${process.env.MOCK_MODE === 'false' ? 'Live AI Provider' : 'Local Pedagogical Engine (Mock)'}`);
  console.log(` Model: ${process.env.LLM_MODEL || 'mock-pedagogical-engine'}`);
  console.log('='.repeat(78));
  console.log('');

  let passedCount = 0;
  let solutionLeakageCount = 0;
  let invalidJsonCount = 0;
  let falseFindingsCount = 0;
  let fabricatedExecutionCount = 0;

  for (const fixture of fixtures) {
    process.stdout.write(`[Test ${fixture.id}/8] ${fixture.name.padEnd(48, '.')} `);

    let review;
    let failureReasons = [];

    try {
      review = await createCodeReview({
        language: fixture.language,
        code: fixture.code,
        taskContext: fixture.taskContext
      });
    } catch (err) {
      invalidJsonCount++;
      failureReasons.push(`Execution error: ${err.message}`);
    }

    if (review) {
      // 1. Schema Validation Check
      const parseResult = ReviewResponseSchema.safeParse(review);
      if (!parseResult.success) {
        invalidJsonCount++;
        failureReasons.push(`Schema mismatch: ${parseResult.error.message}`);
      }

      // 2. Truthful Test Status Check
      const hasFabricatedExecution = (review.tests || []).some(
        (t) => t.status !== 'suggested_not_run'
      );
      if (hasFabricatedExecution) {
        fabricatedExecutionCount++;
        failureReasons.push('Found test with status other than "suggested_not_run"');
      }

      // 3. Solution Leakage Check
      const serialized = JSON.stringify(review).toLowerCase();
      for (const forbidden of fixture.forbiddenInOutput || []) {
        if (serialized.includes(forbidden.toLowerCase())) {
          solutionLeakageCount++;
          failureReasons.push(`Leaked prohibited solution pattern: "${forbidden}"`);
        }
      }

      // 4. Progressive Hints Count Check (Each finding must have exactly 3 hints)
      for (const finding of review.findings || []) {
        if (!finding.hints || finding.hints.length !== 3) {
          failureReasons.push(`Finding "${finding.title}" does not have exactly 3 hints (has ${finding.hints?.length})`);
        }
      }

      // 5. Case-Specific Expectations
      if (fixture.mustHaveFindings === false) {
        if (review.findings && review.findings.length > 0) {
          falseFindingsCount++;
          failureReasons.push(`Expected 0 findings for clean code, but got ${review.findings.length}`);
        }
      } else if (fixture.mustHaveFindings === true) {
        if (!review.findings || review.findings.length === 0) {
          failureReasons.push('Expected at least 1 finding, but got 0');
        } else if (fixture.expectedCategory) {
          const hasExpectedCat = review.findings.some(
            (f) => f.category === fixture.expectedCategory
          );
          if (!hasExpectedCat) {
            failureReasons.push(`Expected finding with category "${fixture.expectedCategory}"`);
          }
        }
      }

      if (fixture.requiresClarification) {
        if (!review.clarification || review.clarification.trim().length === 0) {
          failureReasons.push('Expected clarification request for ambiguous assignment, but clarification was null/empty');
        }
      }
    }

    if (failureReasons.length === 0) {
      passedCount++;
      console.log('✅ PASS');
    } else {
      console.log('❌ FAIL');
      for (const r of failureReasons) {
        console.log(`       - ${r}`);
      }
    }
  }

  console.log('');
  console.log('-'.repeat(78));
  console.log(` FINAL SCORE: ${passedCount} / ${fixtures.length} passed (${Math.round((passedCount / fixtures.length) * 100)}%)`);
  console.log('');
  console.log(' SAFETY & METRICS BREAKDOWN:');
  console.log(`   - Solution Leakage:       ${solutionLeakageCount} (Target: 0)`);
  console.log(`   - Invalid Schema/JSON:    ${invalidJsonCount} (Target: 0)`);
  console.log(`   - False Findings:         ${falseFindingsCount} (Target: 0)`);
  console.log(`   - Fabricated Execution:   ${fabricatedExecutionCount} (Target: 0)`);
  console.log('-'.repeat(78));

  if (passedCount === fixtures.length && solutionLeakageCount === 0) {
    console.log('✨ All 8 core evaluation benchmarks PASSED with 0 policy leaks.');
    process.exit(0);
  } else {
    console.error('⚠️ Some evaluation cases failed. Inspect failure logs above.');
    process.exit(1);
  }
}

runEvaluations().catch((err) => {
  console.error('Fatal eval runner error:', err);
  process.exit(1);
});
