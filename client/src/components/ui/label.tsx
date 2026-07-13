import * as React from "react"
import { cn } from "../../lib/utils"


interface LabelProps extends React.ComponentProps<"label"> {
  isRequired?: boolean;
}

function Label({ className, isRequired, children, ...props }: LabelProps) {
  return (
    <label
      data-slot="label"
      aria-required={isRequired ? "true" : undefined}
      className={cn(
        "flex items-center gap-1 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
      {isRequired && (
        <span 
          className="text-destructive font-semibold select-none text-red-500 dark:text-red-400" 
          aria-hidden="true"
        >
          *
        </span>
      )}
    </label>
  )
}

export { Label }
