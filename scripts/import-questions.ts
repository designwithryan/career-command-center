import "dotenv/config"
import { readFileSync } from "fs"
import { join } from "path"

const CONTENT_BASE = "/Users/ryan-mac/Claude-cowork/About me"

type QuestionRecord = {
  text: string
  idealAnswer: string
  category: string
  round: string
  company: string | null
  tags: string
}

function parseInterviewPrepFile(): QuestionRecord[] {
  const content = readFileSync(
    join(CONTENT_BASE, "DESIGN_LEADERSHIP_INTERVIEW_PREP.md"),
    "utf-8"
  )
  const questions: QuestionRecord[] = []
  const lines = content.split("\n")

  let currentRound = "any"
  let currentRoundNum = 0
  let i = 0

  const roundMap: Record<string, string> = {
    "ROUND 1": "recruiter",
    "ROUND 2": "hm",
    "ROUND 3": "team",
    "ROUND 4": "executive",
  }

  while (i < lines.length) {
    const line = lines[i]

    // Detect round
    for (const [key, val] of Object.entries(roundMap)) {
      if (line.startsWith(`## ${key}`)) {
        currentRound = val
        currentRoundNum++
      }
    }

    // Detect question line: **Q1. "..."**
    const qMatch = line.match(/^\*\*Q\d+\.\s+"?(.+?)"?\*\*/)
    if (qMatch) {
      const questionText = qMatch[1].replace(/[*_]/g, "").trim()
      const answerLines: string[] = []

      // Collect answer lines until next question or section header
      let j = i + 1
      while (j < lines.length) {
        const nextLine = lines[j]
        if (nextLine.match(/^\*\*Q\d+\./) || nextLine.startsWith("## ") || nextLine.startsWith("### Common")) break
        if (nextLine.trim()) answerLines.push(nextLine.trim())
        j++
      }

      const answer = answerLines
        .filter((l) => !l.startsWith("#"))
        .join("\n")
        .trim()

      if (questionText.length > 10) {
        questions.push({
          text: questionText,
          idealAnswer: answer || "See DESIGN_LEADERSHIP_INTERVIEW_PREP.md for full answer framework.",
          category: categorizeQuestion(questionText),
          round: currentRound,
          company: null,
          tags: JSON.stringify([currentRound, `round-${currentRoundNum}`]),
        })
      }
    }

    i++
  }

  return questions
}

function parsePortfolioQuestionsFile(): QuestionRecord[] {
  const content = readFileSync(
    join(CONTENT_BASE, "PORTFOLIO_INTERVIEW_QUESTIONS.md"),
    "utf-8"
  )
  const questions: QuestionRecord[] = []
  const lines = content.split("\n")

  let currentCompany: string | null = null
  let currentSection = ""
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    // Detect company
    if (line.includes("ANACONDA")) currentCompany = "anaconda"
    else if (line.includes("DIGITAS")) currentCompany = "digitas"

    // Detect section
    const sectionMatch = line.match(/^###?\s+\*\*?SECTION\s+\d+[:\s]+(.+?)\*\*?/)
    if (sectionMatch) currentSection = sectionMatch[1].trim()

    // Skip answer sections
    if (line.includes("Ryan's Answer")) {
      i++
      continue
    }

    // Detect numbered questions: "1. **Question text**" or "1. Question text"
    const qMatch = line.match(/^\d+\.\s+\*?\*?(.+?)\*?\*?\s*$/)
    if (qMatch && currentCompany) {
      const questionText = qMatch[1].replace(/\*\*/g, "").trim()

      // Collect sub-bullets as part of the question context
      const subBullets: string[] = []
      let j = i + 1
      while (j < lines.length && lines[j].match(/^\s+-\s+/)) {
        subBullets.push(lines[j].trim().replace(/^-\s+/, ""))
        j++
      }

      const fullQuestion = subBullets.length
        ? `${questionText}\n\nConsider: ${subBullets.join(" | ")}`
        : questionText

      if (questionText.length > 10) {
        questions.push({
          text: fullQuestion,
          idealAnswer: `See PORTFOLIO_INTERVIEW_QUESTIONS.md — ${currentCompany.toUpperCase()} — ${currentSection}`,
          category: categorizeQuestion(questionText),
          round: "hm",
          company: currentCompany,
          tags: JSON.stringify([currentCompany, "portfolio", currentSection.toLowerCase().replace(/\s+/g, "-")]),
        })
      }

      i = j
      continue
    }

    i++
  }

  return questions
}

function categorizeQuestion(text: string): string {
  const lower = text.toLowerCase()
  if (lower.includes("design system") || lower.includes("component") || lower.includes("adoption")) return "design-systems"
  if (lower.includes("team") || lower.includes("hire") || lower.includes("hiring") || lower.includes("scale") || lower.includes("manag")) return "team-building"
  if (lower.includes("ai") || lower.includes("automation") || lower.includes("machine learning")) return "ai"
  if (lower.includes("leadership") || lower.includes("leader") || lower.includes("vision") || lower.includes("strateg")) return "leadership"
  if (lower.includes("product") || lower.includes("roadmap") || lower.includes("priorit")) return "product"
  if (lower.includes("salary") || lower.includes("compensation") || lower.includes("expect")) return "logistics"
  if (lower.includes("yourself") || lower.includes("background") || lower.includes("tell me about")) return "intro"
  return "general"
}

async function main() {
  // Dynamic import to avoid top-level await issues with Prisma client generation timing
  const { db } = await import("../lib/db")

  const existing = await db.question.count()
  if (existing > 0) {
    console.log(`Database already has ${existing} questions. Skipping import.`)
    console.log("To re-import, clear the Question table first.")
    await db.$disconnect()
    return
  }

  console.log("Parsing interview prep questions...")
  const prepQuestions = parseInterviewPrepFile()
  console.log(`  Found ${prepQuestions.length} questions from DESIGN_LEADERSHIP_INTERVIEW_PREP.md`)

  console.log("Parsing portfolio questions...")
  const portfolioQuestions = parsePortfolioQuestionsFile()
  console.log(`  Found ${portfolioQuestions.length} questions from PORTFOLIO_INTERVIEW_QUESTIONS.md`)

  const all = [...prepQuestions, ...portfolioQuestions]
  console.log(`Importing ${all.length} total questions...`)

  for (const q of all) {
    await db.question.create({ data: q })
  }

  console.log(`✓ Imported ${all.length} questions successfully.`)
  await db.$disconnect()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
