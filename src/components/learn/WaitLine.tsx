import type { VerbForm } from '@/learn/verbs'

/** The button on a grammar pattern that waits for a verb form. It doesn't name the form: the verb forms page knows which is next. */
export const LEARN_FORMS = 'Learn verb forms'

/**
 * Why a grammar pattern isn't offered yet: it is built on verb forms not learned yet (the Writer's words).
 * With one form, it names the form and its ending, the ending kept on one line.
 */
export function WaitLine({ forms }: { forms: VerbForm[] }) {
  if (forms.length === 1)
    return (
      <>
        This pattern uses the {forms[0].name}{' '}
        <span className="whitespace-nowrap">
          (
          <span lang="ja" className="font-jp">
            〜{forms[0].ending}
          </span>
          ).
        </span>{' '}
        It opens once you’ve learned that form.
      </>
    )
  if (forms.length === 2)
    return (
      <>
        This pattern uses the {forms[0].name} and the {forms[1].name}. It opens once you’ve learned both.
      </>
    )
  return <>This pattern uses {forms.length} verb forms you haven’t learned yet. It opens once you’ve learned them.</>
}
