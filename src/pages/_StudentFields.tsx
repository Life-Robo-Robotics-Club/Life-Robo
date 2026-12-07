import { Selector } from "@astryxdesign/core/Selector";
import { TextInput } from "@astryxdesign/core/TextInput";
import { DEPARTMENTS, STUDY_YEARS } from "@shared/types";
import type { StudentErrors, StudentField, StudentValues } from "@/lib/student";

// Each control's id is `${uid}-${field}` so forms can focus the first error by id. Astryx puts the id
// on the focusable element: the <input> of a TextInput and the trigger <button> of a Selector.

/** Native attributes Astryx forwards to the <input> but does not type (maxLength). */
const native = (attrs: { maxLength?: number }) => attrs as Record<string, unknown>;

const YEAR_OPTIONS = STUDY_YEARS.map((y) => ({ value: String(y), label: `${y}${["st", "nd", "rd", "th", "th"][y - 1]} year` }));

export function StudentFields({
  uid,
  values,
  errors,
  onChange,
  disabled,
}: {
  uid: string;
  values: StudentValues;
  errors: StudentErrors;
  onChange: (field: StudentField, value: string) => void;
  disabled?: boolean;
}) {
  const props = (f: StudentField) => ({
    id: `${uid}-${f}`,
    htmlName: f,
    value: values[f],
    onChange: (v: string) => onChange(f, v),
    isDisabled: disabled,
    status: errors[f] ? { type: "error" as const, message: errors[f] } : undefined,
    width: "100%",
  });

  return (
    <>
      <TextInput label="Roll / enrolment no." type="text" autoComplete="off" {...native({ maxLength: 40 })} {...props("rollNo")} />
      <TextInput
        label="WhatsApp number"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        placeholder="+91 98765 43210"
        {...native({ maxLength: 20 })}
        {...props("phone")}
      />
      <Selector label="Department" placeholder="Select department" options={[...DEPARTMENTS]} {...props("department")} />
      <Selector label="Year of study" placeholder="Select year" options={YEAR_OPTIONS} {...props("year")} />
      {values.department === "Other" && (
        <div className="min-w-0 sm:col-span-2">
          <TextInput
            label="Your department / course"
            type="text"
            placeholder="e.g. B.Sc Physics"
            {...native({ maxLength: 70 })}
            {...props("departmentOther")}
          />
        </div>
      )}
    </>
  );
}
