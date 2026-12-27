// Also loaded by scripts/test-members.mjs and scripts/phones.mjs, so keep this file free of imports.

/**
 * Accounts for trying out games that need a full table. They are ordinary members, but only
 * `npm run phones` can log them in, and no list of people to choose from shows them.
 * Found by id, because names can change.
 */
export const TEST_MEMBERS = [
  { id: "6dcd4282-3946-43c9-8930-74e0ea2f6b9b", name: "Test 1" },
  { id: "00da3c3a-13c0-4681-a778-d5590d6fd79f", name: "Test 2" },
  { id: "8bb57846-609c-464e-a99a-8045c8ed3692", name: "Test 3" },
  { id: "fa33998e-3bbc-4e6d-b95b-71ad1cd3ba8d", name: "Test 4" },
  { id: "c23e0da0-c5e7-4095-ba51-f6c6a70eb7c2", name: "Test 5" },
];

const ids = new Set(TEST_MEMBERS.map(({ id }) => id));
export const isTestMember = (memberId: string) => ids.has(memberId);

/** Stands where a PIN would. It is not six digits, so nobody can type it on the login page. */
export const TEST_PIN = "test-phone";
