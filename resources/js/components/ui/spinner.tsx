import { ThreeDots } from 'react-loading-icons'

import { cn } from "@/lib/utils"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <ThreeDots
      role="status"
      aria-label="Loading"
      className={cn("h-16 w-16 text-blue-500", className)}
      {...props}
    />
  )
}

export { Spinner }