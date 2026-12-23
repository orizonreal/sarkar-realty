"use client";

import { useRef, useState } from "react";
import { calculateEmi } from "@/lib/emi";
import { formatPrice, formatRupees } from "@/lib/format";
import { useEarlyInput } from "@/lib/useEarlyInput";

const digits = (s: string) => s.replace(/\D/g, "").slice(0, 10);
const decimal = (s: string) => s.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 5);

export function EmiCalculator() {
  const [amount, setAmount] = useState("5000000");
  const [rate, setRate] = useState("8.5");
  const [years, setYears] = useState("20");

  const amountRef = useRef<HTMLInputElement>(null);
  const rateRef = useRef<HTMLInputElement>(null);
  const yearsRef = useRef<HTMLInputElement>(null);
  useEarlyInput(amountRef, (v) => setAmount(digits(v)));
  useEarlyInput(rateRef, (v) => setRate(decimal(v)));
  useEarlyInput(yearsRef, (v) => setYears(digits(v).slice(0, 2)));

  const principal = Number(amount);
  const emi = rate === "" ? null : calculateEmi(principal, Number(rate), Number(years));

  return (
    <form onSubmit={(e) => e.preventDefault()} aria-label="EMI calculator" className="grid gap-10 md:grid-cols-2 md:gap-12">
      <div className="grid content-start gap-5">
        <div>
          <label htmlFor="emi-amount" className="mb-1 block font-medium">
            Loan amount in rupees
          </label>
          <input
            id="emi-amount"
            ref={amountRef}
            className="field num"
            inputMode="numeric"
            autoComplete="off"
            value={amount}
            onChange={(e) => setAmount(digits(e.target.value))}
            aria-describedby="emi-amount-words"
          />
          <p id="emi-amount-words" className="num mt-1 text-base text-soft">
            {principal >= 100_000 ? `${formatRupees(principal)}, which is ${formatPrice(principal)}` : "Enter ₹1 lakh or more"}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="emi-rate" className="mb-1 block font-medium">
              Interest, % a year
            </label>
            <input
              id="emi-rate"
              ref={rateRef}
              className="field num"
              inputMode="decimal"
              autoComplete="off"
              value={rate}
              onChange={(e) => setRate(decimal(e.target.value))}
              aria-describedby="emi-rate-note"
            />
          </div>
          <div>
            <label htmlFor="emi-years" className="mb-1 block font-medium">
              Years
            </label>
            <input
              id="emi-years"
              ref={yearsRef}
              className="field num"
              inputMode="numeric"
              autoComplete="off"
              value={years}
              onChange={(e) => setYears(digits(e.target.value).slice(0, 2))}
            />
          </div>
        </div>
        <p id="emi-rate-note" className="text-base text-soft">
          8.5% is only an example. Enter the rate your bank offers you.
        </p>
      </div>
      <div aria-live="polite" className="num">
        <p className="font-medium">Monthly EMI</p>
        <p data-testid="emi-monthly" className="mt-1 text-5xl leading-none font-semibold text-banyan [font-stretch:84%] lg:text-6xl">
          {emi ? formatRupees(emi.monthly) : "–"}
        </p>
        <dl className="mt-6 border-t border-line">
          {[
            ["Total interest", emi?.interest],
            ["Total payment", emi?.total],
          ].map(([label, value]) => (
            <div key={label as string} className="flex flex-wrap justify-between gap-x-4 border-b border-line py-2.5">
              <dt>{label}</dt>
              <dd className="font-semibold">{typeof value === "number" ? formatRupees(value) : "–"}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-base text-soft">
          {emi ? "Estimate only. Your bank decides the final figures." : "Enter an amount, a rate up to 50% and 1 to 40 years."}
        </p>
      </div>
    </form>
  );
}
