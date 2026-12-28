import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const headingVariants = cva("font-semibold", {
  variants: {
    size: {
      page: "text-(length:--text-title-page) leading-tight",
      dialog: "text-(length:--text-title-dialog) leading-snug",
      section: "text-xl",
      sub: "text-lg",
    },
  },
  defaultVariants: { size: "section" },
})

const DEFAULT_TAG = { page: "h1", dialog: "h2", section: "h2", sub: "h3" } as const

/**
 * 제목. 크기는 size 로만 고른다.
 * 태그는 크기에 맞춰 정해지며(page 는 h1, 나머지는 h2 또는 h3),
 * 문서 구조가 다르면 as 로 바꾼다.
 *
 * @example
 * <Heading size="page">직원 등록</Heading>
 */
function Heading({
  className,
  size = "section",
  as,
  ...props
}: React.ComponentProps<"h1"> &
  VariantProps<typeof headingVariants> & {
    as?: "h1" | "h2" | "h3" | "div"
  }) {
  const Comp = as ?? DEFAULT_TAG[size ?? "section"]
  return (
    <Comp
      data-slot="heading"
      className={cn(headingVariants({ size }), className)}
      {...props}
    />
  )
}

const textVariants = cva("", {
  variants: {
    size: {
      inherit: "",
      lg: "text-base",
      body: "text-(length:--text-body)",
      sm: "text-sm",
      caption: "text-(length:--text-caption)",
    },
    tone: {
      inherit: "",
      default: "text-foreground",
      muted: "text-muted-foreground",
      success: "text-success",
      warning: "text-warning",
      danger: "text-destructive",
      accent: "text-accent-foreground",
    },
    weight: {
      inherit: "",
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
    },
  },
  defaultVariants: { size: "inherit", tone: "inherit", weight: "inherit" },
})

/**
 * 본문 글자. 크기, 색, 굵기를 정해진 값 안에서만 고른다.
 * 값을 주지 않으면 둘러싼 글자의 모양을 그대로 따른다.
 *
 * @example
 * <Text size="sm" tone="muted">안내 문구</Text>
 * <Text as="span" tone="success" weight="medium">저장했습니다</Text>
 */
function Text({
  className,
  size,
  tone,
  weight,
  as: Comp = "p",
  ...props
}: React.ComponentProps<"p"> &
  VariantProps<typeof textVariants> & {
    as?: "p" | "span" | "div"
  }) {
  return (
    <Comp
      data-slot="text"
      className={cn(textVariants({ size, tone, weight }), className)}
      {...props}
    />
  )
}

export { Heading, Text }
