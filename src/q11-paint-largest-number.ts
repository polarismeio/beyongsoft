// dp[t] = max digit count for exact cost t, then build greedily from digit 9 down.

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
