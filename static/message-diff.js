// Keep words, whitespace, and punctuation intact so highlights never alter the
// original text. Unicode marks belong to their word (including decomposed accents).
const MESSAGE_DIFF_TOKENS = /[\p{L}\p{N}\p{M}_]+|\s+|[^\s\p{L}\p{N}\p{M}_]+/gu;
const MAX_MESSAGE_DIFF_CELLS = 250_000;

/**
 * Compare consecutive message versions without rendering or escaping HTML.
 * Removing insertions reconstructs previousText; removing deletions reconstructs
 * currentText. Large changed regions fall back to a single removal and addition.
 */
export function messageTextDiff(previousText, currentText) {
  const previous = String(previousText ?? "");
  const current = String(currentText ?? "");
  if (previous === current) return previous ? [{ type: "equal", text: previous }] : [];

  const before = previous.match(MESSAGE_DIFF_TOKENS) || [];
  const after = current.match(MESSAGE_DIFF_TOKENS) || [];
  let start = 0;
  while (start < before.length && start < after.length && before[start] === after[start]) start += 1;
  let beforeEnd = before.length;
  let afterEnd = after.length;
  while (beforeEnd > start && afterEnd > start && before[beforeEnd - 1] === after[afterEnd - 1]) {
    beforeEnd -= 1;
    afterEnd -= 1;
  }

  const segments = [];
  const append = (type, text) => {
    if (!text) return;
    const last = segments[segments.length - 1];
    if (last?.type === type) last.text += text;
    else segments.push({ type, text });
  };
  append("equal", before.slice(0, start).join(""));

  const beforeLength = beforeEnd - start;
  const afterLength = afterEnd - start;
  const width = afterLength + 1;
  const cellCount = (beforeLength + 1) * width;
  if (!beforeLength || !afterLength || cellCount > MAX_MESSAGE_DIFF_CELLS) {
    append("delete", before.slice(start, beforeEnd).join(""));
    append("insert", after.slice(start, afterEnd).join(""));
  } else {
    // The longest common subsequence aligns separate changes within one edit.
    // Prefix/suffix trimming keeps small edits in very long messages inexpensive;
    // the cell cap bounds both quadratic work and allocation for large rewrites.
    const lengths = new Uint32Array(cellCount);
    for (let oldIndex = beforeLength - 1; oldIndex >= 0; oldIndex -= 1) {
      for (let newIndex = afterLength - 1; newIndex >= 0; newIndex -= 1) {
        const cell = oldIndex * width + newIndex;
        lengths[cell] = before[start + oldIndex] === after[start + newIndex]
          ? lengths[cell + width + 1] + 1
          : Math.max(lengths[cell + width], lengths[cell + 1]);
      }
    }

    let oldIndex = 0;
    let newIndex = 0;
    while (oldIndex < beforeLength || newIndex < afterLength) {
      if (oldIndex < beforeLength && newIndex < afterLength && before[start + oldIndex] === after[start + newIndex]) {
        append("equal", before[start + oldIndex]);
        oldIndex += 1;
        newIndex += 1;
      } else if (oldIndex < beforeLength && (newIndex === afterLength
        || lengths[(oldIndex + 1) * width + newIndex] >= lengths[oldIndex * width + newIndex + 1])) {
        append("delete", before[start + oldIndex]);
        oldIndex += 1;
      } else {
        append("insert", after[start + newIndex]);
        newIndex += 1;
      }
    }
  }

  append("equal", before.slice(beforeEnd).join(""));
  return segments;
}
