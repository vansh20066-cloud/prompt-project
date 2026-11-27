/**
 * Pedagogical sample starter programs for students and evaluators.
 */
export const SAMPLE_PROGRAMS = [
  {
    id: 'off-by-one',
    label: 'Off-by-One Array Index (JS)',
    language: 'javascript',
    taskContext: 'Return the very first item from an array.',
    code: `function getFirstItem(items) {
  // Return the first element of the list
  return items[1];
}`
  },
  {
    id: 'syntax-error',
    label: 'Syntax Error: Missing Colon (Python)',
    language: 'python',
    taskContext: 'Check whether a number is positive.',
    code: `def is_positive(num)
  if num > 0:
    return True
  return False`
  },
  {
    id: 'runtime-edge',
    label: 'Runtime Edge Case: Empty List (Python)',
    language: 'python',
    taskContext: 'Calculate the average of an array of numbers.',
    code: `def calculate_average(scores):
  total = sum(scores)
  return total / len(scores)`
  },
  {
    id: 'style-names',
    label: 'Style & Readability: Single Letter Names (JS)',
    language: 'javascript',
    taskContext: 'Calculate the total price of an item including sales tax.',
    code: `function calc(p, t) {
  let a = p * t;
  let b = p + a;
  return b;
}`
  },
  {
    id: 'clean-code',
    label: 'Sound Code: String Reversal (JS)',
    language: 'javascript',
    taskContext: 'Return whether a given word is a palindrome.',
    code: `function isPalindrome(text) {
  if (typeof text !== 'string') return false;
  const clean = text.toLowerCase().replace(/[^a-z0-9]/g, '');
  const reversed = clean.split('').reverse().join('');
  return clean === reversed;
}`
  }
];
