"use client";

import { useActionState } from "react";
import { addChildAction, type ActionState } from "./actions";
import { Input, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const initialState: ActionState = {};
const CURRENT_YEAR = new Date().getFullYear();

export function AddChildForm() {
  const [state, formAction, pending] = useActionState(addChildAction, initialState);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <Input name="name" placeholder="Child's name" required className="w-44" />
      <Select name="birthYear" required defaultValue="" className="w-28">
        <option value="" disabled>
          Age
        </option>
        {Array.from({ length: 17 }, (_, age) => (
          <option key={age} value={CURRENT_YEAR - age}>
            {age} yrs
          </option>
        ))}
      </Select>
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "Adding…" : "+ Add child"}
      </Button>
      {state?.error && <p className="w-full text-sm text-danger-500">{state.error}</p>}
    </form>
  );
}
