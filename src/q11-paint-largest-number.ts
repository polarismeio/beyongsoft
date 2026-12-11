// Q11 - largest integer you can paint with total cost exactly `target`.
//
// A longer number is always bigger, so first find the max number of digits
// for every cost 0..target (unbounded knapsack, dp[t] = max digits with cost
// exactly t, -Infinity if impossible). Then build the answer greedily from
// the front: take the biggest digit that still lets us finish with the
// max length.
//
// Time O(9 * target), space O(target).

export function largestNumber(cost: number[], target: number): string {
  const dp = new Array<number>(target + 1).fill(-Infinity);
  dp[0] = 0;

  for (let t = 1; t <= target; t++) {
    for (let d = 0; d < 9; d++) {
      if (cost[d] <= t && dp[t - cost[d]] + 1 > dp[t]) {
        dp[t] = dp[t - cost[d]] + 1;
      }
    }
  }

  if (dp[target] < 1) return '0';

  const out: number[] = [];
  let t = target;
  for (let d = 8; d >= 0; d--) {
    while (cost[d] <= t && dp[t - cost[d]] === dp[t] - 1) {
      out.push(d + 1);
      t -= cost[d];
    }
  }

  return out.join('');
}
