import { useLayoutEffect, useRef } from 'react'
import { motion } from 'framer-motion'

export default function Overlay({ children, className, label, onClose }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const dialog = ref.current
    const previous = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    dialog.querySelector('button')?.focus()
    return () => {
      dialog.close()
      document.body.style.overflow = previous
    }
  }, [])

  return (
    <motion.dialog
      ref={ref}
      className={className}
      aria-label={label}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
    >
      {children}
    </motion.dialog>
  )
}
