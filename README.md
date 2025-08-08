# LLM Document Processor

A modern Next.js application for intelligent document analysis and decision-making using natural language queries. This project leverages custom UI components, advanced theming (light/dark mode), and a simulated LLM (Large Language Model) workflow to process insurance-related queries and display results with high interactivity and clarity.

## Features
- **Natural Language Query Input:** Users can enter queries about insurance claims, medical procedures, and policy details.
- **Document Listing:** Displays available PDF datasets for reference and semantic retrieval.
- **Intelligent Processing:** Simulates LLM-based decision-making, extracting key entities and mapping relevant policy clauses.
- **Results Dashboard:** Shows decision summary, approved amount, confidence score, justification, extracted information, relevant clauses, and full JSON output.
- **Example Queries:** Quick buttons to try sample queries and see the system in action.
- **Dark Mode & Theme Toggle:** Fully supports light/dark mode with a toggle switch, using Tailwind CSS and custom theme provider.
- **Custom UI Components:** Includes cards, buttons, tabs, alerts, badges, and more for a polished user experience.
- **Toast Notifications:** Custom hook for toast messages (see `hooks/use-toast.ts`).

## Tech Stack
- **Next.js** (App Router, TypeScript)
- **React** (Functional components, hooks)
- **Tailwind CSS** (Utility-first styling, dark mode)
- **Lucide-react** (Icon library)
- **Custom UI Library** (Reusable components in `components/ui/`)

## Folder Structure
- `app/` — Main application pages and layout
- `components/` — UI components and theme management
- `data/` — Example PDF datasets
- `hooks/` — Custom React hooks (e.g., toast notifications)
- `lib/` — Utility and processing logic

## Usage
1. Clone the repository.
2. Install dependencies with `npm install`.
3. Run the development server: `npm run dev`.
4. Open the app in your browser and interact with the document processor.

## Customization
- Add more datasets to the `data/` folder.
- Extend UI components or processing logic in `components/` and `lib/`.
- Adjust theming via `theme-provider.tsx` and Tailwind config.

## License
MIT
