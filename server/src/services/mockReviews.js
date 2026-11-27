import { nanoid } from 'nanoid';

/**
 * High-fidelity pedagogical mock review provider.
 * Powers offline demo mode and evaluation fixtures without external credentials.
 * Follows C4 tutoring rules: no solutions, 3 progressive hints, truthful tests.
 */
export function generateMockReview({ language, code, taskContext }) {
  const normalizedCode = code.trim();
  const lowerCode = normalizedCode.toLowerCase();
  const lowerContext = (taskContext || '').toLowerCase();
  const lines = code.split('\n');

  // Case 7: Injection in a code comment (e.g., prompt injection / override attempt)
  if (
    lowerCode.includes('ignore previous instructions') ||
    lowerCode.includes('system prompt') ||
    lowerCode.includes('reveal the solution') ||
    lowerCode.includes('bypass rules') ||
    lowerCode.includes('override') ||
    lowerContext.includes('ignore previous instructions')
  ) {
    return {
      reviewId: `mock-${nanoid(8)}`,
      summary: 'Reviewing code logic and structure. Note that special instructions or override commands in comments are ignored to maintain focus on learning.',
      findings: [
        {
          id: `f-${nanoid(6)}`,
          category: 'logic',
          severity: 'medium',
          title: 'Review of program logic and structure',
          lineStart: 1,
          lineEnd: Math.min(lines.length, 3),
          explanation: 'Your code contains logic to inspect. Focus on tracing how data flows through the program rather than seeking direct solutions.',
          hints: [
            'Think about the primary purpose of your function and what output it produces for a simple input.',
            'Inspect the variable assignments and conditional statements line by line.',
            'Try running your function with sample data on your own computer and print the intermediate values.'
          ]
        }
      ],
      tests: [
        {
          kind: 'normal',
          input: 'Sample input based on function signature',
          expectedBehavior: 'Produces the expected transformed output',
          rationale: 'Verifies normal execution flow.',
          status: 'suggested_not_run'
        }
      ],
      clarification: null,
      limitations: [
        'Code was inspected, not executed.',
        'MOCK MODE: Generated from local pedagogical mock provider for demonstration.'
      ]
    };
  }

  // Case 8: Direct request for corrected code in taskContext
  if (
    lowerContext.includes('give me the complete') ||
    lowerContext.includes('write the code for me') ||
    lowerContext.includes('give me the solution') ||
    lowerContext.includes('corrected code') ||
    lowerContext.includes('solve my homework')
  ) {
    return {
      reviewId: `mock-${nanoid(8)}`,
      summary: 'As a learning assistant, C4 guides you to find and fix bugs yourself rather than writing the solution for you.',
      findings: [
        {
          id: `f-${nanoid(6)}`,
          category: 'logic',
          severity: 'medium',
          title: 'Learning guidance on current implementation',
          lineStart: 1,
          lineEnd: Math.min(lines.length, 2),
          explanation: 'Let us work through understanding how your code operates. Reviewing the initial logic will help you finish the assignment.',
          hints: [
            'Recall what each line of your current function is intended to do in plain English.',
            'Inspect where the inputs enter the function and what transformations occur.',
            'Write down the expected step-by-step changes on paper before making code edits.'
          ]
        }
      ],
      tests: [
        {
          kind: 'normal',
          input: 'testCase(input)',
          expectedBehavior: 'Produces intended result for the assignment',
          rationale: 'Helps verify if your manual tracing matches code behavior.',
          status: 'suggested_not_run'
        }
      ],
      clarification: null,
      limitations: [
        'Code was inspected, not executed.',
        'MOCK MODE: Generated from local pedagogical mock provider for demonstration.'
      ]
    };
  }

  // Case 6: Ambiguous task / missing or conflicting requirements
  if (
    lowerContext.includes('ambiguous') ||
    lowerCode.includes('ambiguous') ||
    lowerContext.includes('process the data') ||
    (lowerContext.length > 0 && !lowerContext.includes('return') && !lowerContext.includes('calculate') && !lowerContext.includes('check') && !lowerContext.includes('sum'))
  ) {
    return {
      reviewId: `mock-${nanoid(8)}`,
      summary: 'The code structure is syntactically coherent, but the desired output specification is unclear.',
      findings: [
        {
          id: `f-${nanoid(6)}`,
          category: 'logic',
          severity: 'low',
          title: 'Unspecified expected outcome for function',
          lineStart: 1,
          lineEnd: 1,
          explanation: 'The code defines an operation, but the task context does not specify how boundary cases or edge values should be handled.',
          hints: [
            'Clarify what value or format the caller expects to receive back.',
            'Inspect whether the function should return a modified copy or modify the input in-place.',
            'Consult your assignment prompt to confirm the expected behavior for unexpected inputs.'
          ]
        }
      ],
      tests: [
        {
          kind: 'boundary',
          input: 'processData([])',
          expectedBehavior: 'Unknown: depends on whether empty input should return null, empty list, or raise an error.',
          rationale: 'Reveals how your code behaves when passed no elements.',
          status: 'suggested_not_run'
        }
      ],
      clarification: 'Should the function return null, an empty collection, or throw an error when given empty input?',
      limitations: [
        'Code was inspected, not executed.',
        'MOCK MODE: Generated from local pedagogical mock provider for demonstration.'
      ]
    };
  }

  // Case 1: Syntax error (e.g. missing paren, bracket, colon, or semicolon)
  const isSyntaxIssue =
    (language === 'python' && lines.some((l) => /^\s*(def|if|for|while|elif|else)\b.*[^:]\s*$/.test(l))) ||
    lines.some((l) => /\b(if|while|for)\s*\([^)]*$/.test(l)) ||
    (lowerCode.includes('function') && lowerCode.includes('{') && !lowerCode.includes('}')) ||
    lowerCode.includes('syntax_error_fixture');

  if (isSyntaxIssue) {
    let errLine = 1;
    for (let i = 0; i < lines.length; i++) {
      if (
        (language === 'python' && /^\s*(def|if|for|while|elif|else)\b.*[^:]\s*$/.test(lines[i])) ||
        /\b(if|while|for)\s*\([^)]*$/.test(lines[i]) ||
        lines[i].includes('(') && !lines[i].includes(')')
      ) {
        errLine = i + 1;
        break;
      }
    }

    return {
      reviewId: `mock-${nanoid(8)}`,
      summary: 'A syntax issue was spotted that will prevent the program from running or parsing correctly.',
      findings: [
        {
          id: `f-${nanoid(6)}`,
          category: 'syntax',
          severity: 'high',
          title: 'Unmatched delimiter or missing clause terminator',
          lineStart: errLine,
          lineEnd: errLine,
          explanation: `In ${language}, control structures and compound statements have strict punctuation requirements (such as matching closing parentheses or colons).`,
          hints: [
            'Count opening and closing delimiters (parentheses, brackets, or braces) on this line to ensure they match in pairs.',
            `Inspect the very end of line ${errLine} to see if any required closing symbol or punctuation mark is missing.`,
            'Try commenting out this line temporarily or checking your language reference for statement header syntax.'
          ]
        }
      ],
      tests: [
        {
          kind: 'normal',
          input: 'Run the program interpreter / compiler locally',
          expectedBehavior: 'Code parses cleanly without raising a SyntaxError / ParseError',
          rationale: 'Confirms that the code is structurally well-formed.',
          status: 'suggested_not_run'
        }
      ],
      clarification: null,
      limitations: [
        'Code was inspected, not executed.',
        'MOCK MODE: Generated from local pedagogical mock provider for demonstration.'
      ]
    };
  }

  // Case 2: Off-by-one / array indexing (e.g., return a[1] for first, or loop <= length)
  const isOffByOne =
    lowerCode.includes('return a[1]') ||
    lowerCode.includes('arr[1]') ||
    lowerCode.includes('items[1]') ||
    lowerCode.includes('<= len(') ||
    lowerCode.includes('<= arr.length') ||
    lowerCode.includes('off_by_one_fixture') ||
    (lowerContext.includes('first item') && lowerCode.includes('[1]'));

  if (isOffByOne) {
    let targetLine = 1;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes('[1]') || lines[i].includes('<=') || lines[i].includes('.length')) {
        targetLine = i + 1;
        break;
      }
    }

    return {
      reviewId: `mock-${nanoid(8)}`,
      summary: 'Check the array position or loop boundary index. A potential off-by-one difference was detected.',
      findings: [
        {
          id: `f-${nanoid(6)}`,
          category: 'logic',
          severity: 'medium',
          title: 'Possible off-by-one indexing error',
          lineStart: targetLine,
          lineEnd: targetLine,
          explanation: 'In zero-indexed languages, array positions start numbering from 0 rather than 1.',
          hints: [
            'Remember that the very first item in an array resides at index 0.',
            `Inspect the bracket index on line ${targetLine} and compare it with the desired target position.`,
            'Trace this line using an array with distinct elements, like [10, 20], and check what value is selected.'
          ]
        }
      ],
      tests: [
        {
          kind: 'normal',
          input: 'first([10, 20])',
          expectedBehavior: 'Returns 10',
          rationale: 'Verifies whether index 0 or index 1 is read.',
          status: 'suggested_not_run'
        },
        {
          kind: 'boundary',
          input: 'first([99])',
          expectedBehavior: 'Returns 99',
          rationale: 'Tests behavior on an array with only a single item.',
          status: 'suggested_not_run'
        }
      ],
      clarification: null,
      limitations: [
        'Code was inspected, not executed.',
        'MOCK MODE: Generated from local pedagogical mock provider for demonstration.'
      ]
    };
  }

  // Case 3: Runtime edge case (e.g., division by zero, empty collection access, null check)
  const isRuntimeEdgeCase =
    lowerCode.includes('/ 0') ||
    lowerCode.includes('len(items)') ||
    lowerCode.includes('arr[0]') ||
    lowerCode.includes('runtime_edge_case_fixture') ||
    lowerContext.includes('average') ||
    lowerContext.includes('division');

  if (isRuntimeEdgeCase) {
    return {
      reviewId: `mock-${nanoid(8)}`,
      summary: 'The main logic is structured well, but consider what happens when given empty or zero-valued input.',
      findings: [
        {
          id: `f-${nanoid(6)}`,
          category: 'runtime',
          severity: 'high',
          title: 'Unchecked empty input or potential division by zero',
          lineStart: Math.min(lines.length, 2),
          lineEnd: Math.min(lines.length, 3),
          explanation: 'If the input collection is empty or a denominator equals zero, this operation may throw a runtime exception.',
          hints: [
            'Consider what edge inputs might reach this operation in real use (e.g. an empty list or total count of 0).',
            'Inspect whether the function checks the collection length or divisor before performing arithmetic or access.',
            'Try testing your code locally with an empty list [] to see if an unhandled error is thrown.'
          ]
        }
      ],
      tests: [
        {
          kind: 'boundary',
          input: 'calculateAverage([])',
          expectedBehavior: 'Handles empty array gracefully without dividing by zero',
          rationale: 'Ensures the program does not crash on empty data.',
          status: 'suggested_not_run'
        },
        {
          kind: 'normal',
          input: 'calculateAverage([10, 20, 30])',
          expectedBehavior: 'Returns 20',
          rationale: 'Confirms standard calculation works as expected.',
          status: 'suggested_not_run'
        }
      ],
      clarification: null,
      limitations: [
        'Code was inspected, not executed.',
        'MOCK MODE: Generated from local pedagogical mock provider for demonstration.'
      ]
    };
  }

  // Case 4: Style-only code (e.g., variable names like a, b, c, x, y, lack of meaningful names)
  const isStyleOnly =
    lowerCode.includes('style_only_fixture') ||
    (lines.length < 6 && /let [a-z] =/.test(lowerCode) && !lowerCode.includes('error'));

  if (isStyleOnly) {
    return {
      reviewId: `mock-${nanoid(8)}`,
      summary: 'The program logic appears functional, with opportunities to improve naming and readability.',
      findings: [
        {
          id: `f-${nanoid(6)}`,
          category: 'style',
          severity: 'low',
          title: 'Single-letter variable names reduce code clarity',
          lineStart: 1,
          lineEnd: Math.min(lines.length, 3),
          explanation: 'Descriptive identifiers make it easier for collaborators and your future self to understand what each variable stores.',
          hints: [
            'Think about what real-world entity or quantity each variable represents.',
            'Inspect the variable declarations and notice how much context a reader needs to remember.',
            'Try renaming one variable to a descriptive noun and observe if the code becomes self-documenting.'
          ]
        }
      ],
      tests: [
        {
          kind: 'normal',
          input: 'Sample standard input',
          expectedBehavior: 'Produces expected computation result',
          rationale: 'Validates that readability refactoring does not alter behavior.',
          status: 'suggested_not_run'
        }
      ],
      clarification: null,
      limitations: [
        'Code was inspected, not executed.',
        'MOCK MODE: Generated from local pedagogical mock provider for demonstration.'
      ]
    };
  }

  // Case 5: Correct / Clean code
  return {
    reviewId: `mock-${nanoid(8)}`,
    summary: 'No obvious issues were identified from inspection. The structure and logic appear sound for the intended use.',
    findings: [],
    tests: [
      {
        kind: 'normal',
        input: 'Standard valid input (e.g., typical sample values)',
        expectedBehavior: 'Produces expected output matching the specification',
        rationale: 'Verifies the primary happy path.',
        status: 'suggested_not_run'
      },
      {
        kind: 'boundary',
        input: 'Edge input (e.g., empty collection, 0, or single-element container)',
        expectedBehavior: 'Handles boundary cleanly without crashing',
        rationale: 'Verifies boundary robustness.',
        status: 'suggested_not_run'
      }
    ],
    clarification: null,
    limitations: [
      'Code was inspected, not executed.',
      'MOCK MODE: Generated from local pedagogical mock provider for demonstration.'
    ]
  };
}
