import { logo } from './logo-html'

export function Logo() {
  return <div className="brand" dangerouslySetInnerHTML={{ __html: logo(17.6) }} />
}
