import type { DCLogic } from '../runtime'
export default function makeLogic(base: typeof DCLogic): new () => DCLogic
