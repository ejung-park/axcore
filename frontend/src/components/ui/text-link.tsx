import * as React from "react"
import { cn } from "cn"
import { Slot } from "radix-ui"

/**
 * 글자 모양의 링크. 기본은 a 태그이고, 라우터의 Link 나 button 으로 쓸 때는
 * asChild 를 주고 그 요소를 안에 넣는다.
 *
 * @example
 * <TextLink asChild><Link to="/admin/org">조직·직원</Link></TextLink>
 * <TextLink asChild><button type="button" onClick={open}>열기</button></TextLink>
 */
function TextLink({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a"
  return (
    <Comp
      data-slot="text-link"
      className={cn(
        "rounded-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
      {...props}
    />
  )
}

export { TextLink }
