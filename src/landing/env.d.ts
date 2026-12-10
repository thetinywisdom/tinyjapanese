interface ImportMetaEnv {
  /** Where the landing page posts a sign-up. Unset: the page can't take sign-ups. */
  readonly VITE_SIGNUP_URL?: string
  /** Where the website sends its counts (our own counter). Unset: nothing is counted. */
  readonly VITE_COUNT_URL?: string
}
