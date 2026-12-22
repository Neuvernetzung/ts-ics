import { OBJECT_END, OBJECT_START } from "@/constants";
import type {
  IcsComponentInput,
  IcsComponentNode,
  IcsContentLine,
} from "@/types/parse";

import { getLine } from "./line";
import { splitLinesWithNumbers } from "./splitLines";

/** Splits and unfolds the input once and parses every content line (RFC 5545 3.1). */
export const tokenizeIcs = (str: string): IcsContentLine[] =>
  splitLinesWithNumbers(str).map(({ text, lineNumber }) => {
    const { property, line } = getLine(text);
    return { property, line, lineNumber };
  });

const createNode = (name: string, lineNumber: number): IcsComponentNode => ({
  name,
  lineNumber,
  properties: [],
  components: [],
});

// Component names are case-insensitive (RFC 5545 3.1); trailing whitespace is tolerated.
const getComponentName = (contentLine: IcsContentLine) => {
  const name = contentLine.line.value.trim().toUpperCase();

  if (!name)
    throw new Error(
      `Missing component name in "${contentLine.property}" at line ${contentLine.lineNumber} (RFC 5545 §3.6).`
    );

  return name;
};

/**
 * Builds the component tree in one pass with a `BEGIN`/`END` stack (RFC 5545 3.4, 3.6).
 * Every component is kept, including unknown IANA and X- components. Unbalanced delimiters throw.
 */
export const buildIcsComponentTree = (
  contentLines: IcsContentLine[]
): IcsComponentNode => {
  const root = createNode("", 0);
  const stack: IcsComponentNode[] = [root];
  let current = root;

  for (const contentLine of contentLines) {
    if (contentLine.property === OBJECT_START) {
      const node = createNode(
        getComponentName(contentLine),
        contentLine.lineNumber
      );
      current.components.push(node);
      stack.push(node);
      current = node;
      continue;
    }

    if (contentLine.property === OBJECT_END) {
      const name = getComponentName(contentLine);

      if (current === root)
        throw new Error(
          `Unexpected "END:${name}" at line ${contentLine.lineNumber}: no component is open (RFC 5545 §3.6).`
        );

      if (current.name !== name)
        throw new Error(
          `Unexpected "END:${name}" at line ${contentLine.lineNumber}: expected "END:${current.name}" for "BEGIN:${current.name}" at line ${current.lineNumber} (RFC 5545 §3.6).`
        );

      stack.pop();
      current = stack[stack.length - 1];
      continue;
    }

    current.properties.push(contentLine);
  }

  if (current !== root)
    throw new Error(
      `Missing "END:${current.name}" for "BEGIN:${current.name}" at line ${current.lineNumber} (RFC 5545 §3.6).`
    );

  return root;
};

/** Parses an ICS string into a component tree. The returned root (name `""`) holds the top-level components. */
export const parseIcsComponentTree = (str: string): IcsComponentNode =>
  buildIcsComponentTree(tokenizeIcs(str));

/**
 * Returns the component a converter works on. A string is parsed once; if it consists of a single
 * component with the expected name, that component is used, otherwise its top-level lines are.
 */
export const resolveIcsComponent = (
  input: IcsComponentInput,
  names: string | readonly string[]
): IcsComponentNode => {
  if (typeof input !== "string") return input;

  const root = parseIcsComponentTree(input);
  const nameList: readonly string[] =
    typeof names === "string" ? [names] : names;

  if (root.properties.length === 0) {
    const component = root.components.find((c) => nameList.includes(c.name));
    if (component) return component;
  }

  return { ...root, name: nameList[0] };
};
