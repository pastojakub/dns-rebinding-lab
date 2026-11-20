/*
 * Shared, mutable lab state.
 *
 * In a real service the defense would be a fixed deployment setting. For the
 * teaching exercise we let the "defender" flip it at runtime (from the browser,
 * no container restart) so a student can watch the attack succeed and then fail.
 *
 * DEFENSE_ENABLED only seeds the INITIAL value; after that the toggle lives here.
 */
export const labState = {
  defenseEnabled: process.env.DEFENSE_ENABLED === 'true',
};

// The capture-the-flag goal. The student can only obtain this by successfully
// reading the internal service through the DNS rebind.
export const LAB_FLAG = process.env.LAB_FLAG || 'FLAG{s4me_0rigin_f00led_by_dns}';
