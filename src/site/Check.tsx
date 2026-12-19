/** The check mark of a right answer. With no label it's decoration. `still`: it was there from the start, so it doesn't come in. */
export function Check({ label, still }: { label?: string; still?: boolean }) {
  return (
    <span className={still ? 'check' : 'check set'} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
  )
}
