import * as React from "react"
import { cn } from "cn"

const variants = {
  h1: { as: "h1", className: "font-heading scroll-m-20 text-4xl font-extrabold tracking-tight" },
  h2: { as: "h2", className: "font-heading scroll-m-20 text-3xl font-semibold tracking-tight" },
  h3: { as: "h3", className: "font-heading scroll-m-20 text-2xl font-semibold tracking-tight" },
  h4: { as: "h4", className: "font-heading scroll-m-20 text-xl font-semibold tracking-tight" },
  p: { as: "p", className: "leading-7" },
  lead: { as: "p", className: "text-xl text-muted-foreground" },
  large: { as: "div", className: "text-lg font-semibold" },
  small: { as: "small", className: "text-sm font-medium leading-none" },
  muted: { as: "p", className: "text-sm text-muted-foreground" },
  blockquote: { as: "blockquote", className: "mt-6 border-l-2 pl-6 italic" },
} as const

type TypographyVariant = keyof typeof variants

type BaseTypographyProps = {
  variant?: TypographyVariant
  text?: React.ReactNode
} & React.HTMLAttributes<HTMLElement>

export function BaseTypography({
  variant = "p",
  text,
  children,
  className,
  ...props
}: BaseTypographyProps) {
  const { as: Tag, className: variantClassName } = variants[variant]

  return (
    <Tag className={cn(variantClassName, className)} {...props}>
      {children ?? text}
    </Tag>
  )
}
