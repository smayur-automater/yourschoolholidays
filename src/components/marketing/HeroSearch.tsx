import { Input, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AGE_BANDS, BUDGETS } from "@/lib/constants";

export function HeroSearch() {
  return (
    <form action="/explore" method="get" className="grid gap-3 rounded-2xl bg-surface p-4 shadow-[var(--shadow-float)] sm:grid-cols-[1.3fr_1fr_1fr_1fr_auto] sm:p-3">
      <Input name="suburb" placeholder="📍 Suburb or postcode" aria-label="Location" />
      <Select name="ageBand" defaultValue="" aria-label="Child's age">
        <option value="">👧 Any age</option>
        {AGE_BANDS.map((b) => (
          <option key={b.key} value={b.key}>
            {b.label}
          </option>
        ))}
      </Select>
      <Select name="dateMode" defaultValue="" aria-label="Dates">
        <option value="">📅 Any date</option>
        <option value="today">Today</option>
        <option value="tomorrow">Tomorrow</option>
        <option value="weekend">This weekend</option>
        <option value="holidays">School holidays</option>
      </Select>
      <Select name="budget" defaultValue="any" aria-label="Budget">
        <option value="any">💰 Any price</option>
        {BUDGETS.filter((b) => b.key !== "any").map((b) => (
          <option key={b.key} value={b.key}>
            {b.label}
          </option>
        ))}
      </Select>
      <Button type="submit" size="lg">
        Find Activities
      </Button>
    </form>
  );
}
