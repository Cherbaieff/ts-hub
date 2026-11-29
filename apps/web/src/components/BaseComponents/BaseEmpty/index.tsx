import type { ComponentProps, ReactNode } from "react";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { BaseButton } from "@/components/BaseComponents/BaseButton";

type BaseEmptyLink = {
  href: string;
  label: string;
};

type BaseEmptyProps = {
  icon?: ReactNode;
  title: string;
  description?: string;
  buttons?: ComponentProps<typeof BaseButton>[];
  link?: BaseEmptyLink;
  className?: string;
};

export function BaseEmpty({
  icon,
  title,
  description,
  buttons,
  link,
  className,
}: BaseEmptyProps) {
  return (
    <Empty className={className}>
      <EmptyHeader>
        {icon && (
          <EmptyMedia
            variant="icon"
            className="size-12 [&_svg:not([class*='size-'])]:size-6"
          >
            {icon}
          </EmptyMedia>
        )}
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>

      {buttons && buttons.length > 0 && (
        <EmptyContent>
          <div className="flex items-center gap-2">
            {buttons.map((button, index) => (
              <BaseButton key={index} {...button} />
            ))}
          </div>
        </EmptyContent>
      )}

      {link && (
        <EmptyDescription>
          <a href={link.href}>{link.label}</a>
        </EmptyDescription>
      )}
    </Empty>
  );
}
