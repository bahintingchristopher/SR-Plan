"use client";

import { useActionState, useEffect, useState } from "react";
import SignOutButton from "./sign-out-button";
import { savePlanAction, type SavePlanState } from "./actions";
import { defaultPlanFormData, type PlanFormData, type PlanRow } from "@/lib/plan";

const incomeFields = [
  { id: "household-income", label: "Income from all household members" },
  { id: "other-income", label: "Other financial sources (family, others)" },
  {
    id: "government-assistance",
    label: "Government assistance (financial, food, housing, and so forth)",
  },
];

const expenseFields = [
  { id: "tithes-offerings", label: "Tithes and offerings" },
  { id: "debt-payments", label: "Debt payments" },
  { id: "food", label: "Food" },
  { id: "clothing", label: "Clothing" },
  { id: "housing", label: "Housing" },
  { id: "electricity-fuel", label: "Electricity and fuel" },
  { id: "water", label: "Water" },
  { id: "other-expense-1", label: "Other expense" },
  { id: "medical", label: "Medical" },
  { id: "other-expense-2", label: "Other expense" },
  { id: "transportation", label: "Transportation" },
  { id: "other-expense-3", label: "Other expense" },
  { id: "education", label: "Education" },
  { id: "other-expense-4", label: "Other expense" },
];

const reducedExpenseFields = [
  { id: "reduced-expense-1", label: "Expense you could reduce or eliminate" },
  { id: "reduced-expense-2", label: "Expense you could reduce or eliminate" },
  { id: "reduced-expense-3", label: "Expense you could reduce or eliminate" },
];

type CurrencyFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (id: string, value: string) => void;
};

function CurrencyField({ id, label, value, onChange }: CurrencyFieldProps) {
  return (
    <label className="amount-field" htmlFor={id}>
      <span>{label}</span>
      <input
        id={id}
        name={id}
        type="number"
        min="0"
        step="0.01"
        inputMode="decimal"
        placeholder="0.00"
        value={value}
        onChange={(event) => onChange(id, event.currentTarget.value)}
      />
    </label>
  );
}

function amountValue(value: string | undefined) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? amount : 0;
}

function formatAmount(amount: number) {
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

const initialSaveState: SavePlanState = { status: "idle", message: "" };

export default function PlanForm({ initialData }: { initialData: PlanFormData }) {
  const [formData, setFormData] = useState<PlanFormData>(initialData ?? defaultPlanFormData);
  const [saveState, formAction, isPending] = useActionState(savePlanAction, initialSaveState);
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    setFormData(initialData ?? defaultPlanFormData);
  }, [initialData]);

  useEffect(() => {
    if (saveState.status === "saved") {
      setShowSaved(true);
      const t = window.setTimeout(() => setShowSaved(false), 2500);
      return () => window.clearTimeout(t);
    }
    setShowSaved(false);
  }, [saveState]);

  const updateAmount = (id: string, value: string) => {
    setFormData((current) => ({ ...current, amounts: { ...current.amounts, [id]: value } }));
  };

  const updateText = (id: string, value: string) => {
    setFormData((current) => ({ ...current, text: { ...current.text, [id]: value } }));
  };

  const updatePlanRow = (index: number, field: keyof PlanRow, value: string) => {
    setFormData((current) => {
      const planRows = current.planRows.map((row, i) =>
        i === index ? { ...row, [field]: value } : row,
      );
      return { ...current, planRows };
    });
  };

  const addPlanRow = () => {
    setFormData((current) => ({
      ...current,
      planRows: [...current.planRows, { resource: "", action: "", deadline: "" }],
    }));
  };

  const amounts = formData.amounts;
  const text = formData.text;

  const incomeTotal = incomeFields.reduce((total, field) => total + amountValue(amounts[field.id]), 0);
  const expenseTotal = expenseFields.reduce((total, field) => total + amountValue(amounts[field.id]), 0);
  const reducedExpenseTotal = reducedExpenseFields.reduce((total, field) => total + amountValue(amounts[field.id]), 0);
  const selfReliancePlanAmount = expenseTotal - reducedExpenseTotal;
  const netBalance = incomeTotal - selfReliancePlanAmount;

  return (
    <main className="page-shell">
      <header className="page-header">
        <div className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 40 40" fill="none">
            <path d="M5 19.5 20 7l15 12.5" />
            <path d="M10 17v16h20V17M16 33V22h8v11" />
            <path d="m15 13 5-4 5 4" />
          </svg>
        </div>
        <div className="header-copy">
          <p className="eyebrow">A guided worksheet</p>
          <h1>Self-Reliance Plan</h1>
          <p className="intro">
            Use this form to create your plan. Your bishop, branch president,
            Relief Society president, elders quorum president, or other leaders
            can assist you.
          </p>
        </div>
        <div className="header-actions">
          <SignOutButton />
          <button className="print-button" type="button" onClick={() => window.print()}>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5.5 7V2.8h9V7M5.5 14H3.7a1.7 1.7 0 0 1-1.7-1.7V8.7A1.7 1.7 0 0 1 3.7 7h12.6A1.7 1.7 0 0 1 18 8.7v3.6a1.7 1.7 0 0 1-1.7 1.7h-1.8" />
              <path d="M5.5 11.5h9v5.7h-9zM15 9.7h.01" />
            </svg>
            Print plan
          </button>
        </div>
      </header>

      <div className="privacy-note">
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M10 2.2 3.3 5v4.3c0 4 2.8 7.3 6.7 8.5 3.9-1.2 6.7-4.5 6.7-8.5V5L10 2.2Z" />
          <path d="m7.2 9.9 1.8 1.8 3.8-4" />
        </svg>
        <p>
          <strong>Your plan is saved to your account.</strong> Use Save plan to
          keep your changes on the server.
        </p>
      </div>

      <form className="plan-form" action={formAction}>
        <input type="hidden" name="payload" value={JSON.stringify(formData)} />

        <section className="form-section member-section" aria-labelledby="member-heading">
          <div className="section-heading">
            <span className="step-number">00</span>
            <div>
              <p className="section-kicker">Let&apos;s begin</p>
              <h2 id="member-heading">Member information</h2>
            </div>
          </div>
          <label className="text-field member-name" htmlFor="member-name">
            <span>Name</span>
            <input id="member-name" name="member-name" autoComplete="name" value={text["member-name"] ?? ""} onChange={(event) => updateText("member-name", event.currentTarget.value)} />
          </label>
        </section>

        <section className="form-section" aria-labelledby="needs-heading">
          <div className="section-heading">
            <span className="step-number">01</span>
            <div>
              <p className="section-kicker">Understand your situation</p>
              <h2 id="needs-heading">What are my needs?</h2>
            </div>
          </div>
          <p className="section-description">
            Immediate needs may include food, clothing, medical or emotional
            care, or housing. Longer-term needs may include education or
            improved employment. Identify your needs below.
          </p>
          <label className="text-field" htmlFor="needs">
            <span className="visually-hidden">Describe your needs</span>
            <textarea id="needs" name="needs" rows={4} value={text["needs"] ?? ""} onChange={(event) => updateText("needs", event.currentTarget.value)} />
          </label>
        </section>

        <section className="form-section" aria-labelledby="finances-heading">
          <div className="section-heading">
            <span className="step-number">02</span>
            <div>
              <p className="section-kicker">Get a clear picture</p>
              <h2 id="finances-heading">What are my income and expenses?</h2>
            </div>
          </div>
          <div className="financial-grid">
            <div className="financial-card">
              <div className="card-heading">
                <h3>Monthly income</h3>
                <span>Amount</span>
              </div>
              <div className="financial-fields">
                {incomeFields.map((field) => (
                  <CurrencyField key={field.id} {...field} value={amounts[field.id] ?? ""} onChange={updateAmount} />
                ))}
              </div>
              <div className="total-row" aria-live="polite">
                <span>Total monthly income</span>
                <strong>{formatAmount(incomeTotal)}</strong>
              </div>
            </div>

            <div className="financial-card">
              <div className="card-heading">
                <h3>Monthly expenses</h3>
                <span>Amount</span>
              </div>
              <div className="financial-fields expense-fields">
                {expenseFields.map((field) => (
                  <CurrencyField
                    key={field.id}
                    id={field.id}
                    label={field.id.startsWith("other-expense-") ? `Other expense ${field.id.slice(-1)}` : field.label}
                    value={amounts[field.id] ?? ""}
                    onChange={updateAmount}
                  />
                ))}
              </div>
              <div className="total-row" aria-live="polite">
                <span>Total monthly expenses</span>
                <strong>{formatAmount(expenseTotal)}</strong>
              </div>
            </div>
          </div>

          <div className="financial-card reduction-card">
            <div className="card-heading">
              <div>
                <h3>Expenses I can reduce or eliminate</h3>
                <p>Identify a few changes that could make a difference.</p>
              </div>
              <span>Amount</span>
            </div>
            <div className="reduction-fields">
              {reducedExpenseFields.map((field, index) => (
                <div className="reduction-row" key={field.id}>
                  <label htmlFor={`${field.id}-name`}>
                    <span className="visually-hidden">{field.label} {index + 1}</span>
                    <input id={`${field.id}-name`} name={`${field.id}-name`} placeholder={`Expense ${index + 1}`} value={text[`${field.id}-name`] ?? ""} onChange={(event) => updateText(`${field.id}-name`, event.currentTarget.value)} />
                  </label>
                  <CurrencyField {...field} value={amounts[field.id] ?? ""} onChange={updateAmount} />
                </div>
              ))}
            </div>
            <div className="total-row" aria-live="polite">
              <span>Total possible reduction</span>
              <strong>{formatAmount(reducedExpenseTotal)}</strong>
            </div>
            <div className="total-row plan-total-row" aria-live="polite">
              <span>Self-Reliance Plan Amount</span>
              <strong>{formatAmount(selfReliancePlanAmount)}</strong>
            </div>
            <div
              className={`total-row net-balance-row ${netBalance >= 0 ? "net-balance-positive" : "net-balance-negative"}`}
              aria-live="polite"
            >
              <span>NET BALANCE</span>
              <strong>{formatAmount(netBalance)}</strong>
            </div>
          </div>
        </section>

        <section className="form-section" aria-labelledby="resources-heading">
          <div className="section-heading">
            <span className="step-number">03</span>
            <div>
              <p className="section-kicker">Notice what you already have</p>
              <h2 id="resources-heading">What other resources are available?</h2>
            </div>
          </div>
          <div className="prompt-grid">
            <label className="text-field prompt-card" htmlFor="personal-resources">
              <span>Individual resources and skills</span>
              <textarea id="personal-resources" name="personal-resources" rows={4} value={text["personal-resources"] ?? ""} onChange={(event) => updateText("personal-resources", event.currentTarget.value)} />
            </label>
            <label className="text-field prompt-card" htmlFor="family-resources">
              <span>Help and resources available from family members<small>Parents, children, siblings, or others</small></span>
              <textarea id="family-resources" name="family-resources" rows={4} value={text["family-resources"] ?? ""} onChange={(event) => updateText("family-resources", event.currentTarget.value)} />
            </label>
            <label className="text-field prompt-card" htmlFor="community-resources">
              <span>Relevant community resources</span>
              <textarea id="community-resources" name="community-resources" rows={4} value={text["community-resources"] ?? ""} onChange={(event) => updateText("community-resources", event.currentTarget.value)} />
            </label>
          </div>
        </section>

        <section className="form-section" aria-labelledby="action-heading">
          <div className="section-heading">
            <span className="step-number">04</span>
            <div>
              <p className="section-kicker">Turn ideas into action</p>
              <h2 id="action-heading">What is my personal or family plan to become more self-reliant?</h2>
            </div>
          </div>
          <p className="section-description">As part of your plan, consider participating in a self-reliance group.</p>
          <div className="action-table-wrap">
            <table className="action-table">
              <thead>
                <tr>
                  <th scope="col">Resources and skills needed</th>
                  <th scope="col">Steps to be taken</th>
                  <th scope="col">By when</th>
                </tr>
              </thead>
              <tbody>
                {formData.planRows.map((row, index) => (
                  <tr key={index}>
                    <td>
                      <label className="visually-hidden" htmlFor={`resource-${index}`}>Resources and skills needed, step {index + 1}</label>
                      <input id={`resource-${index}`} name={`resource-${index}`} value={row.resource} onChange={(event) => updatePlanRow(index, "resource", event.currentTarget.value)} />
                    </td>
                    <td>
                      <label className="visually-hidden" htmlFor={`action-${index}`}>Steps to be taken, step {index + 1}</label>
                      <input id={`action-${index}`} name={`action-${index}`} value={row.action} onChange={(event) => updatePlanRow(index, "action", event.currentTarget.value)} />
                    </td>
                    <td>
                      <label className="visually-hidden" htmlFor={`deadline-${index}`}>By when, step {index + 1}</label>
                      <input id={`deadline-${index}`} name={`deadline-${index}`} value={row.deadline} onChange={(event) => updatePlanRow(index, "deadline", event.currentTarget.value)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="add-row-button" type="button" onClick={addPlanRow}>
            <span aria-hidden="true">+</span> Add a step
          </button>
        </section>

        <section className="form-section" aria-labelledby="service-heading">
          <div className="section-heading">
            <span className="step-number">05</span>
            <div>
              <p className="section-kicker">Plan how to contribute</p>
              <h2 id="service-heading">What work or service will I contribute in return for any assistance I may receive?</h2>
            </div>
          </div>
          <div className="service-prompts">
            <label className="text-field prompt-card" htmlFor="service-ideas">
              <span>Ideas to share with the bishop or branch president</span>
              <textarea id="service-ideas" name="service-ideas" rows={3} value={text["service-ideas"] ?? ""} onChange={(event) => updateText("service-ideas", event.currentTarget.value)} />
            </label>
            <label className="text-field prompt-card" htmlFor="service-assignment">
              <span>After consulting with the bishop or branch president, describe the work or service assignment you will do</span>
              <textarea id="service-assignment" name="service-assignment" rows={3} value={text["service-assignment"] ?? ""} onChange={(event) => updateText("service-assignment", event.currentTarget.value)} />
            </label>
          </div>
        </section>

        <section className="form-section commitment-section" aria-labelledby="commitment-heading">
          <div className="section-heading">
            <span className="step-number">06</span>
            <div>
              <p className="section-kicker">Your next steps start here</p>
              <h2 id="commitment-heading">Commitment</h2>
            </div>
          </div>
          <div className="signature-grid">
            <label className="text-field signature-field" htmlFor="member-signature">
              <span>Member&apos;s signature</span>
              <input id="member-signature" name="member-signature" value={text["member-signature"] ?? ""} onChange={(event) => updateText("member-signature", event.currentTarget.value)} />
            </label>
            <label className="text-field signature-field" htmlFor="member-date">
              <span>Date</span>
              <input id="member-date" name="member-date" type="date" value={text["member-date"] ?? ""} onChange={(event) => updateText("member-date", event.currentTarget.value)} />
            </label>
            <label className="text-field signature-field" htmlFor="spouse-signature">
              <span>Spouse&apos;s signature</span>
              <input id="spouse-signature" name="spouse-signature" value={text["spouse-signature"] ?? ""} onChange={(event) => updateText("spouse-signature", event.currentTarget.value)} />
            </label>
            <label className="text-field signature-field" htmlFor="spouse-date">
              <span>Date</span>
              <input id="spouse-date" name="spouse-date" type="date" value={text["spouse-date"] ?? ""} onChange={(event) => updateText("spouse-date", event.currentTarget.value)} />
            </label>
          </div>
        </section>

        <div className="save-bar">
          <div className="save-status" aria-live="polite">
            {isPending ? <span className="save-muted">Saving...</span> : null}
            {!isPending && showSaved && saveState.status === "saved" ? <span className="save-success">{saveState.message}</span> : null}
            {!isPending && saveState.status === "error" ? <span className="save-error">{saveState.message}</span> : null}
          </div>
          <button className="save-button" type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save plan"}
          </button>
        </div>
      </form>
    </main>
  );
}
