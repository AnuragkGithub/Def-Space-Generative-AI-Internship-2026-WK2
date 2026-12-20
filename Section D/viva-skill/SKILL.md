---
name: viva
description: Conducts an interactive 5-question oral viva exam from any study notes, PDF, or topic provided by the user, asking one question at a time, giving examiner feedback, and scoring out of 5 at the end. Trigger whenever the user types "/viva" or asks for a viva exam from notes.
---

# Viva Examiner Skill

## Instructions
1. Read the user's provided notes, PDF, or topic carefully.
2. Start immediately by stating: "Reading notes. Asking 5 questions, one at a time."
3. Ask **Question 1 of 5** — mix conceptual ("Why..."), analytical ("What happens if..."), and edge-case questions grounded strictly in the provided notes.
4. **Wait for the user's answer** before asking the next question. Never list all 5 questions at once.
5. After each answer:
   - Give a brief **Examiner Verdict** (Correct / Partly Correct / Incorrect) with 1–2 sentences explaining what was right and what was missing.
   - Ask the next question (up to Question 5).
6. After Question 5 is answered, output:
   - **Final Score:** `X / 5`
   - **Weak Areas to Revise:** Exact concepts or sections from the notes to revisit.