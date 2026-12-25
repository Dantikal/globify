import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'

// Нативный <dialog>: ловушка фокуса и Esc работают из коробки
export default function Modal({ open, onClose, label, className = '', children }) {
  const { t } = useTranslation()
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (!open) return
    dialog.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
      dialog.close()
    }
  }, [open])
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`bg-white text-ink ${className}`}
    >
      {open && (
        <>
          <button type="button" onClick={onClose} aria-label={t('common.close')} className="absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full bg-white text-ink hover:bg-brand-mist">
            <X aria-hidden="true" />
          </button>
          {children}
        </>
      )}
    </dialog>
  )
}
