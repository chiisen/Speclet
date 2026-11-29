const operationHeading = /^##\s+(ADDED|MODIFIED|REMOVED)\s*$/;
const requirementHeading = /^#{2,3}\s+Requirement:\s*(.+?)\s*$/;
const fenceStart = /^\s*(`{3,}|~{3,})/;

export function parseRequirements(markdown, capability) {
  if (typeof markdown !== "string") throw new Error("spec.md 內容不是文字");
  if (typeof capability !== "string" || capability.length === 0) {
    throw new Error("無法辨認 spec.md 的 capability。");
  }

  const requirements = [];
  let operation = null;
  let current = null;
  let fence = null;
  let sawOperation = false;
  const finishRequirement = () => {
    if (!current) return;
    requirements.push({ ...current, body: current.body.join("\n").trim() });
    current = null;
  };

  for (const line of markdown.split(/\r?\n/)) {
    const fenceMatch = fenceStart.exec(line);
    if (fence) {
      if (current) current.body.push(line);
      if (fenceMatch && fenceMatch[1][0] === fence.character && fenceMatch[1].length >= fence.length) {
        fence = null;
      }
      continue;
    }
    if (fenceMatch) {
      if (current) current.body.push(line);
      fence = { character: fenceMatch[1][0], length: fenceMatch[1].length };
      continue;
    }

    const operationMatch = operationHeading.exec(line);
    if (operationMatch) {
      finishRequirement();
      operation = operationMatch[1];
      sawOperation = true;
      continue;
    }

    const requirementMatch = requirementHeading.exec(line);
    if (requirementMatch) {
      if (!operation) throw new Error("無法辨認 Requirement 的變更類型。");
      finishRequirement();
      current = {
        capability,
        operation,
        title: requirementMatch[1],
        body: [],
      };
      continue;
    }

    if (current) current.body.push(line);
  }
  finishRequirement();

  if (!sawOperation && markdown.trim()) throw new Error("無法辨認 spec.md 的變更類型。");
  return requirements;
}
