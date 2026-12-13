// Values are 0..1000, so a counting array is enough.

const MAX_VALUE = 1000;

export function relativeSortArray(arr1: number[], arr2: number[]): number[] {
  const count = new Array<number>(MAX_VALUE + 1).fill(0);
  for (const x of arr1) count[x]++;

  const result: number[] = [];

  for (const x of arr2) {
    for (let i = 0; i < count[x]; i++) result.push(x);
    count[x] = 0;
  }

  // values not in arr2, ascending
  for (let v = 0; v <= MAX_VALUE; v++) {
    for (let i = 0; i < count[v]; i++) result.push(v);
  }

  return result;
}
