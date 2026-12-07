import data from './data/course-n5.json'
import type { Course } from './types'

/** The N5 course: what Phase 1 teaches, in order. */
// JSON arrays type as string[][], not tuples; the content build and course tests check the shape.
const course = data as unknown as Course
export default course
