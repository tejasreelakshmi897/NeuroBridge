export function tokenize(text) {
  return (
    text
      .toLowerCase()
      .match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) || []
  );
}

export function analyzeReading(original, spoken) {
  const expected = tokenize(original);
  const actual = tokenize(spoken);

  const m = expected.length;
  const n = actual.length;

  const dp = Array.from(
    { length: m + 1 },
    () => Array(n + 1).fill(0)
  );

  for (let i = 0; i <= m; i++) {
    dp[i][0] = i;
  }

  for (let j = 0; j <= n; j++) {
    dp[0][j] = j;
  }

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost =
        expected[i - 1] === actual[j - 1] ? 0 : 1;

      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }

  let i = m;
  let j = n;

  const results = [];

  while (i > 0 || j > 0) {
    if (
      i > 0 &&
      j > 0 &&
      expected[i - 1] === actual[j - 1] &&
      dp[i][j] === dp[i - 1][j - 1]
    ) {
      results.push({
        type: "correct",
        expected: expected[i - 1],
        spoken: actual[j - 1]
      });

      i--;
      j--;
    } else if (
      i > 0 &&
      j > 0 &&
      dp[i][j] === dp[i - 1][j - 1] + 1
    ) {
      results.push({
        type: "substitution",
        expected: expected[i - 1],
        spoken: actual[j - 1]
      });

      i--;
      j--;
    } else if (
      i > 0 &&
      dp[i][j] === dp[i - 1][j] + 1
    ) {
      results.push({
        type: "omission",
        expected: expected[i - 1],
        spoken: ""
      });

      i--;
    } else {
      const word = actual[j - 1];

      const repeated =
        j > 1 && actual[j - 2] === word;

      results.push({
        type: repeated ? "repetition" : "insertion",
        expected: "",
        spoken: word
      });

      j--;
    }
  }

  results.reverse();

  const correct = results.filter(
    (item) => item.type === "correct"
  ).length;

  const omissions = results.filter(
    (item) => item.type === "omission"
  ).length;

  const substitutions = results.filter(
    (item) => item.type === "substitution"
  ).length;

  const insertions = results.filter(
    (item) => item.type === "insertion"
  ).length;

  const repetitions = results.filter(
    (item) => item.type === "repetition"
  ).length;

  const accuracy = m
    ? Math.round((correct / m) * 1000) / 10
    : 0;

  const wordErrorRate = m
    ? Math.round(
        (
          (omissions +
            substitutions +
            insertions +
            repetitions) /
          m
        ) * 1000
      ) / 10
    : 0;

  const difficultWords = [
    ...new Set(
      results
        .filter(
          (item) =>
            item.type === "omission" ||
            item.type === "substitution"
        )
        .map((item) => item.expected)
    )
  ];

  return {
    results,
    totalWords: m,
    correct,
    omissions,
    substitutions,
    insertions,
    repetitions,
    accuracy,
    wordErrorRate,
    difficultWords
  };
}