
const complexVocabulary = {
  utilize: "use",
  commence: "begin",
  terminate: "end",
  demonstrate: "show",
  ascertain: "find out",
  approximately: "about",
  subsequent: "following",
  consequently: "as a result",
  facilitate: "help",
  prerequisite: "requirement",
  comprehend: "understand",
  sufficient: "enough",
  numerous: "many",
  obtain: "get",
  additional: "extra",
  furthermore: "also",
  nevertheless: "however",
  methodology: "method",
  implement: "put into practice",
  evaluate: "assess",
  indicate: "show",
  determine: "find",
  prior: "before",
  mandatory: "required",
  participate: "take part",
  illustrate: "show with an example",
  elaborate: "explain in more detail"
};

function getWords(text) {

  return text.match(
    /[\p{L}]+(?:['’-][\p{L}]+)*/gu
  ) || [];
}

function getSentences(text) {

  return (
    text.match(/[^.!?]+[.!?]*/g) || []
  )
    .map(sentence => sentence.trim())
    .filter(Boolean);
}

function countSyllables(word) {

  let value = word.toLowerCase();

  value = value.replace(/[^a-z]/g, "");

  if (!value) return 1;

  if (value.length <= 3) return 1;

  value = value.replace(
    /(?:[^laeiouy]es|ed|[^laeiouy]e)$/,
    ""
  );

  value = value.replace(/^y/, "");

  return (
    value.match(/[aeiouy]{1,2}/g) || []
  ).length || 1;
}

export function analyzeMaterial(text) {

  const content = text.trim();

  const words = getWords(content);

  const sentences = getSentences(content);

  const paragraphs = content
    .split(/\n\s*\n/)
    .map(item => item.trim())
    .filter(Boolean);

  const wordCount = words.length;

  const sentenceCount = sentences.length;

  const averageSentenceLength = sentenceCount
    ? wordCount / sentenceCount
    : 0;

  const longSentences = sentences
    .map(sentence => ({
      text: sentence,
      words: getWords(sentence).length
    }))
    .filter(item => item.words > 20);

  const denseParagraphs = paragraphs
    .map((paragraph, index) => ({
      number: index + 1,
      text: paragraph,
      words: getWords(paragraph).length
    }))
    .filter(item => item.words > 100);

  const vocabulary = [
    ...new Set(
      words.map(word => word.toLowerCase())
    )
  ]
    .filter(word => complexVocabulary[word])
    .map(word => ({
      original: word,
      suggestion: complexVocabulary[word]
    }));

  const longWords = [
    ...new Set(
      words.map(word => word.toLowerCase())
    )
  ]
    .filter(word => word.length >= 10)
    .map(word => ({
      word,
      length: word.length
    }));

  const abbreviations = [
    ...new Set(
      content.match(/\b[A-Z]{2,6}\b/g) || []
    )
  ];

  const complexInstructions = sentences.filter(
    sentence => {

      const actions = sentence.match(
        /\b(read|write|explain|describe|compare|identify|calculate|draw|list|discuss|evaluate|submit|complete|answer|analyze|analyse)\b/gi
      ) || [];

      return actions.length >= 3;
    }
  );

  const syllableCount = words.reduce(
    (total, word) =>
      total + countSyllables(word),
    0
  );

  const readability =
    wordCount >= 30 && sentenceCount > 0
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(
              206.835 -
              1.015 * averageSentenceLength -
              84.6 * (syllableCount / wordCount)
            )
          )
        )
      : null;

  const barriers = [];

  if (longSentences.length) {

    barriers.push({
      id: "sentences",
      title: "Long sentences",
      count: longSentences.length,
      description:
        "Long sentences may increase reading and working-memory demands.",
      recommendation:
        "Consider dividing sentences into shorter, meaningful statements."
    });
  }

  if (denseParagraphs.length) {

    barriers.push({
      id: "paragraphs",
      title: "Dense paragraphs",
      count: denseParagraphs.length,
      description:
        "Large blocks of text may make navigation more difficult.",
      recommendation:
        "Use shorter paragraphs, headings and adequate spacing."
    });
  }

  if (vocabulary.length) {

    barriers.push({
      id: "vocabulary",
      title: "Complex vocabulary",
      count: vocabulary.length,
      description:
        "Some words may have simpler alternatives.",
      recommendation:
        "Review suggested alternatives while preserving academic meaning."
    });
  }

  if (longWords.length) {

    barriers.push({
      id: "words",
      title: "Vocabulary support",
      count: longWords.length,
      description:
        "Long words may benefit from pronunciation or definition support.",
      recommendation:
        "Retain essential subject terminology and provide explanations."
    });
  }

  if (abbreviations.length) {

    barriers.push({
      id: "abbreviations",
      title: "Abbreviations",
      count: abbreviations.length,
      description:
        "Unexplained abbreviations may interrupt comprehension.",
      recommendation:
        "Check whether each abbreviation is explained when first introduced."
    });
  }

  if (complexInstructions.length) {

    barriers.push({
      id: "instructions",
      title: "Multi-step instructions",
      count: complexInstructions.length,
      description:
        "Several actions are presented within a single sentence.",
      recommendation:
        "Present each required action as a separate numbered step."
    });
  }

  // Prototype heuristic, not a validated accessibility score.

  const penalty =
    Math.min(25, longSentences.length * 5) +
    Math.min(20, denseParagraphs.length * 10) +
    Math.min(20, vocabulary.length * 2) +
    Math.min(10, longWords.length) +
    Math.min(10, abbreviations.length * 2) +
    Math.min(15, complexInstructions.length * 5);

  const reviewScore = Math.max(
    0,
    100 - penalty
  );

  return {
    wordCount,
    sentenceCount,
    paragraphCount: paragraphs.length,

    averageSentenceLength:
      Number(averageSentenceLength.toFixed(1)),

    longSentences,
    denseParagraphs,
    vocabulary,
    longWords,
    abbreviations,
    complexInstructions,
    readability,
    reviewScore,
    barriers
  };
}
