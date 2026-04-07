import { AsyncSelect } from "@/components/custom-ui/AsyncSelect";
import { wardsSelectQueryOptions } from "@/data-access-layer/wards/wards-select-query-options";

interface ProfileWardSelectProps {
  value: number | null;
  onChange: (wardId: number | null) => void;
}

export function ProfileWardSelect({ value, onChange }: ProfileWardSelectProps) {
  return (
    <AsyncSelect
      queryOptions={wardsSelectQueryOptions}
      preload
      filterFn={(ward, query) => {
        const q = query.toLowerCase();
        return (
          ward.name.toLowerCase().includes(q) ||
          ward.county.toLowerCase().includes(q) ||
          ward.constituency.toLowerCase().includes(q)
        );
      }}
      renderOption={(ward) => (
        <div className="flex flex-col">
          <span className="text-sm font-medium">{ward.name}</span>
          <span className="text-base-content/60 text-xs">
            {ward.constituency}, {ward.county}
          </span>
        </div>
      )}
      getOptionValue={(ward) => String(ward.id)}
      getDisplayValue={(ward) => (
        <span className="truncate text-sm">
          {ward.name} — {ward.county}
        </span>
      )}
      value={value ? String(value) : ""}
      onChange={(val) => onChange(val ? Number(val) : null)}
      label="Wards"
      placeholder="Select your ward..."
      width="100%"
      triggerClassName="w-full"
      clearable
    />
  );
}
