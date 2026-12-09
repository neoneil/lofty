const WORD_PATTERN = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;

function getWords(value: string) {
  return Array.from(value.matchAll(WORD_PATTERN), (match) => ({
    end: (match.index ?? 0) + match[0].length,
    start: match.index ?? 0,
    value: match[0].toLocaleLowerCase("en"),
  }));
}

/**
 * Some legacy PTE rows place a blank marker immediately before the original
 * answer text. Remove only the answer words that genuinely overlap with the
 * beginning of the following text, including multi-word answers.
 */
export function removeDuplicatedAnswerPrefix(text: string, answer?: string | null) {
  if (!answer) {
    return text;
  }

  const answerWords = getWords(answer);
  const followingWords = getWords(text);

  if (
    answerWords.length === 0 ||
    followingWords.length === 0 ||
    text.slice(0, followingWords[0].start).trim().length > 0
  ) {
    return text;
  }

  const maxOverlap = Math.min(answerWords.length, followingWords.length);

  for (let overlap = maxOverlap; overlap > 0; overlap -= 1) {
    const answerSuffix = answerWords.slice(-overlap);
    const followingPrefix = followingWords.slice(0, overlap);
    const isMatch = answerSuffix.every(
      (word, index) => word.value === followingPrefix[index].value,
    );

    if (!isMatch) {
      continue;
    }

    const remainder = text.slice(followingPrefix[overlap - 1].end);

    if (!remainder) {
      return "";
    }

    return /^[,.;:!?)]/.test(remainder) ? remainder : remainder.replace(/^\s+/, " ");
  }

  return text;
}
