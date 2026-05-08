import * as DialogPrimitive from "@radix-ui/react-dialog"
import * as React from "react"
import { useBodyScrollLock } from "@/hooks/use-body-scroll-lock"

interface DialogWrapperProps extends React.ComponentProps<typeof DialogPrimitive.Root> {
    children: React.ReactNode
}

export function DialogWrapper({ children, open, onOpenChange, ...props }: DialogWrapperProps) {
    // Use our custom scroll lock instead of Radix's default behavior
    useBodyScrollLock(open || false)

    return (
        <DialogPrimitive.Root 
            open={open} 
            onOpenChange={onOpenChange}
            modal={true}
            {...props}
        >
            {children}
        </DialogPrimitive.Root>
    )
}

// Export all the other Dialog components as-is
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogPortal = DialogPrimitive.Portal
export const DialogClose = DialogPrimitive.Close
export const DialogOverlay = DialogPrimitive.Overlay
