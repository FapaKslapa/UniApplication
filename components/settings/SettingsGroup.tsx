import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type SettingsGroupProps = {
  label: string;
  children: ReactNode;
};

export function SettingsGroup({ label, children }: SettingsGroupProps) {
  return (
    <section>
      <h2 className="px-1 pt-5 pb-2 text-xs font-semibold text-muted-foreground">
        {label}
      </h2>
      <Card className="py-0">
        <div className="overflow-hidden rounded-lg">
          {Children.toArray(children).map((child, position) => (
            <Fragment key={isValidElement(child) ? child.key : undefined}>
              {position > 0 && <Separator />}
              {child}
            </Fragment>
          ))}
        </div>
      </Card>
    </section>
  );
}
