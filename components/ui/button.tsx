import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// shadcn/ui pattern: variants live in one place, the component stays a plain
// element so it can be a <button> or an <a> (see `buttonClass`).
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-[background-color,border-color,color,transform,box-shadow] duration-200 active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100 [&_svg]:size-[1.1em] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-[#3d58ec] text-white shadow-[0_8px_24px_-10px_rgb(82_113_255/0.9)] hover:bg-[#4a66f5] hover:shadow-[0_10px_28px_-8px_rgb(82_113_255/1)]",
        secondary: "glass text-text hover:border-line-strong",
        outline: "border border-line-strong text-text hover:bg-surface-2",
        ghost: "text-muted hover:bg-surface-2 hover:text-text",
      },
      size: {
        sm: "h-9 rounded-[0.6rem] px-3 text-sm",
        md: "h-11 rounded-control px-5 text-[0.9375rem]",
        lg: "h-12 rounded-control px-6 text-base",
        icon: "size-10 rounded-control",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;

export function buttonClass({ className, variant, size }: ButtonVariants & { className?: string } = {}): string {
  return cn(buttonVariants({ variant, size }), className);
}

export function Button({
  className,
  variant,
  size,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & ButtonVariants) {
  return <button type="button" {...props} className={cn(buttonVariants({ variant, size }), className)} />;
}
