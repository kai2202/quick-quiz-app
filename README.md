# QuizPulse - Multiple Choice Quiz & Practice Platform

A client-side, local-first web application for creating, managing, and taking multiple-choice quizzes with smart text parsing, randomized question ordering, practice mode for incorrect answers, and performance analytics.

---

## Features

- **Raw Text Parser**: Automatically parse plain text questions into structured quiz data supporting the `| Đúng` indicator format.
- **Dynamic Shuffling**: Supports randomizing question order and option choices while preserving correct answer mapping.
- **Fixed Answer Mode**: Option to fix the correct answer position to choice A for structured question authoring.
- **State Persistence**: 100% client-side persistence using browser `localStorage` — no backend required.
- **Practice Mode**: Dedicated retry mode focused exclusively on incorrectly answered and skipped questions.
- **Time & Accuracy Analytics**: Calculates total elapsed time, average time per question, and individual answer status breakdown.
- **Keyboard Navigation**: Quick navigation and option selection using numeric keys (`1`, `2`, `3`, `4`) and `Enter` / `Shift + Enter`.
- **Question Navigator**: Drawer panel with real-time question status indicators (Done, Undone, Current) and quick search.
- **Safety Locks**: Prevents editing question lists while a quiz session is actively in progress.
- **Submit Confirmation Modal**: Prompts an interactive confirmation dialog when submitting with unanswered questions.

---

## Tech Stack

- **Core**: React 19, Vite
- **Styling**: Vanilla CSS (CSS Variables, Responsive Layouts, Modular Architecture)
- **Icons**: Lucide React
- **Notifications**: Sonner
- **Effects**: Canvas Confetti, Web Audio API (Synthesized feedback sounds)
- **Linter**: Oxlint

---

## Project Structure

```
src/
├── styles/
│   ├── variables.css          # Design tokens and theme variables
│   └── base.css               # Reset, typography, shared UI components
├── hooks/
│   ├── index.js               # Barrel export
│   ├── useQuiz.js             # Centralized quiz state and business logic
│   └── useLocalStorage.js     # Custom hooks for persistent local storage
├── constants/
│   ├── index.js               # Barrel export
│   └── storageKeys.js         # LocalStorage key definitions
├── utils/
│   ├── index.js               # Barrel export
│   ├── audio.js               # Web Audio API sound generators
│   ├── helpers.js             # Utility helpers
│   ├── parser.js              # Raw text parser and validators
│   └── shuffle.js             # Fisher-Yates array shuffling utilities
├── components/
│   ├── Header/                # Navigation header and branding
│   ├── EditorTab/             # Question list input, validator, and settings
│   ├── QuizTab/               # Interactive test-taking interface and modal
│   └── ResultTab/             # Score review, analytics, and practice triggers
├── App.jsx                    # Root container
└── main.jsx                   # Application entry point
```

---

## Getting Started

### Prerequisites

- Node.js (version 18.x or higher recommended)
- npm, pnpm, or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd <repository-name>
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

5. Preview production build:
   ```bash
   npm run preview
   ```

6. Run linter:
   ```bash
   npm run lint
   ```

---

## Question Input Format

The editor accepts questions formatted with standard letter prefixes (`A.`, `B.`, `C.`, `D.`). Mark the correct choice by appending `| Đúng` to the choice line.

### Example:

```text
Câu 1: Thủ đô của Việt Nam là gì?
A. Hà Nội | Đúng
B. TP. Hồ Chí Minh
C. Đà Nẵng
D. Hải Phòng

Câu 2: Số nguyên tố chẵn duy nhất là số nào?
A. 0
B. 2 | Đúng
C. 4
D. 6
```

---

## Keyboard Shortcuts

| Key Combination | Action |
|---|---|
| `1` / `2` / `3` / `4` | Select option A, B, C, or D for the currently visible question |
| `Enter` | Scroll to the next question (or scroll to Submit at the end) |
| `Shift + Enter` | Scroll to the previous question |

---

## License

This project is open source and available under the [MIT License](LICENSE).
