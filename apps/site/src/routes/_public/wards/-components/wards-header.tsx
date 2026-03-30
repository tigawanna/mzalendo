interface WardsHeaderProps {
  totalItems?: number;
}

export function WardsHeader({ totalItems }: WardsHeaderProps) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">
          Ward <span className="text-primary">Directory</span>
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
          A comprehensive digital ledger of all administrative wards across Kenya.
          Access detailed geographic and legislative data for civic transparency.
        </p>
      </div>

      {totalItems != null && (
        <div className="flex shrink-0 items-center gap-3 rounded-xl border border-border/30 bg-muted/30 p-4">
          <span className="text-3xl font-bold text-primary">
            {totalItems.toLocaleString()}
          </span>
          <span className="text-xs font-semibold uppercase leading-none tracking-widest text-muted-foreground">
            Total
            <br />
            Active Wards
          </span>
        </div>
      )}
    </header>
  );
}
