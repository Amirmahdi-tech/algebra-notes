import { loadCourse } from '../src/course.ts'

try {
  const root = process.argv[2] ?? '.'
  const course = loadCourse(root)
  console.log(root + ' | مباحث: ' + course.topics.length + ' | قطعه‌ها: ' +
    course.topics.flatMap(t => t.blocks).length + ' | تمرین‌ها: ' + course.exercises.length)
} catch (error) {
  console.error(String(error))
  process.exitCode = 1
}
