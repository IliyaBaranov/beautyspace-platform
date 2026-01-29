import * as React from "react";
import { ChevronsUpDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { useTranslation } from "react-i18next";

export type TargetOption = { id: number; title: string };

export function TargetCombobox({
  placeholder,
  searchPlaceholder,
  value,
  onChange,
  onSearch,
  disabled,
}: {
  placeholder: string;
  searchPlaceholder: string;
  value: TargetOption | null;
  onChange: (v: TargetOption) => void;
  onSearch: (q: string) => Promise<TargetOption[]>;
  disabled?: boolean;
}) {
  const { t } = useTranslation();

  const [open, setOpen] = React.useState(false);
  const [items, setItems] = React.useState<TargetOption[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSearch = async (q: string) => {
    const query = q.trim();
    if (query.length < 2) {
      setItems([]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await onSearch(query);
      setItems(res);
    } catch (e: any) {
      setItems([]);
      setError(e?.message || t("workspace.workspaces.masterReviews.comboSearchFailed"));
      console.error("Search failed:", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={disabled}
        >
          {value ? value.title : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput placeholder={searchPlaceholder} onValueChange={handleSearch} />
          {error ? <div className="px-3 py-2 text-sm text-destructive">{error}</div> : null}
          {loading ? (
            <div className="px-3 py-2 text-sm text-muted-foreground">
              {t("workspace.workspaces.masterReviews.comboSearching")}
            </div>
          ) : (
            <>
              <CommandEmpty>{t("workspace.workspaces.masterReviews.comboEmpty")}</CommandEmpty>
              <CommandGroup>
                {items.map((item) => (
                  <CommandItem
                    key={item.id}
                    value={`${item.id}`}
                    onSelect={() => {
                      onChange(item);
                      setOpen(false);
                    }}
                  >
                    <Check className={cn("mr-2 h-4 w-4", value?.id === item.id ? "opacity-100" : "opacity-0")} />
                    <span className="truncate">{item.title}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
}
