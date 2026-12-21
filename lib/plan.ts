export type PlanRow = { resource: string; action: string; deadline: string };

export type PlanFormData = {
  amounts: Record<string, string>;
  text: Record<string, string>;
  planRows: PlanRow[];
};

export const defaultText: Record<string, string> = {
  "member-name": "",
  needs: "",
  "personal-resources": "",
  "family-resources": "",
  "community-resources": "",
  "service-ideas": "",
  "service-assignment": "",
  "member-signature": "",
  "member-date": "",
  "spouse-signature": "",
  "spouse-date": "",
  "reduced-expense-1-name": "",
  "reduced-expense-2-name": "",
  "reduced-expense-3-name": "",
};

export const defaultPlanFormData: PlanFormData = {
  amounts: {},
  text: defaultText,
  planRows: [
    { resource: "", action: "", deadline: "" },
    { resource: "", action: "", deadline: "" },
    { resource: "", action: "", deadline: "" },
  ],
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function normalizePlanFormData(value: unknown): PlanFormData {
  if (!isObject(value)) return defaultPlanFormData;
  const amounts = isObject(value.amounts)
    ? Object.fromEntries(
        Object.entries(value.amounts).filter(
          (entry): entry is [string, string] => typeof entry[1] === "string",
        ),
      )
    : {};
  const textValue = isObject(value.text) ? value.text : {};
  const text = { ...defaultText };
  for (const key of Object.keys(defaultText)) {
    const v = textValue[key];
    if (typeof v === "string") text[key] = v;
  }
  const planRows = Array.isArray(value.planRows) && value.planRows.length > 0
    ? value.planRows.map((row) => {
        const r = isObject(row) ? row : {};
        return {
          resource: typeof r.resource === "string" ? r.resource : "",
          action: typeof r.action === "string" ? r.action : "",
          deadline: typeof r.deadline === "string" ? r.deadline : "",
        };
      })
    : defaultPlanFormData.planRows;
  return { amounts, text, planRows };
}
