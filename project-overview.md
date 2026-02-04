# Project Overview

This is a hackathon starter template designed for non-technical beginners learning to code with Cursor.

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## Pre-Installed Libraries

These libraries are ready to use - just import them!

| Library | What It Does | Example Use |
|---------|-------------|-------------|
| **framer-motion** | Smooth animations | Make elements fade in, slide, bounce |
| **react-markdown** | Render markdown text | Display AI responses with formatting |
| **sonner** | Toast notifications | Show "Success!" or "Error!" popups |
| **react-confetti** | Confetti explosions 🎊 | Celebrate when something good happens |
| **swr** | Data fetching | Load data from APIs easily |
| **axios** | HTTP requests | Make API calls |
| **lucide-react** | Beautiful icons | Add icons to buttons, cards, etc. |
| **openai** | OpenAI SDK | Chat with GPT, generate text |
| **@fal-ai/client** | Fal.ai SDK | Generate images from text |

## Project Structure

### Core Files

- `/app/page.tsx`: Main landing page - the starting point for participants
- `/app/layout.tsx`: Root layout wrapper for all pages
- `/app/globals.css`: Global styles with Tailwind imports

### API Routes (Examples)

- `/app/api/chat/route.ts`: Example OpenAI chat integration
- `/app/api/generate-image/route.ts`: Example Fal.ai image generation
- `/app/api/text-to-speech/route.ts`: Example ElevenLabs TTS integration
- `/app/api/news/route.ts`: Example News API integration

### Configuration

- `/package.json`: Project dependencies and scripts
- `/tsconfig.json`: TypeScript configuration
- `/tailwind.config.js`: Tailwind CSS configuration
- `/next.config.js`: Next.js configuration
- `/.env.local`: Pre-configured API keys
- `/.cursorrules`: AI assistant behavior rules for beginners

## Available APIs

| API | Environment Variable | Purpose |
|-----|---------------------|---------|
| OpenAI | `OPENAI_API_KEY` | Text generation, chatbots |
| Fal.ai | `FAL_KEY` | Image generation |
| ElevenLabs | `ELEVENLABS_API_KEY` | Text-to-speech |
| News API | `NEWS_API_KEY` | News article fetching |
| Firecrawl | `FIRECRAWL_API_KEY` | Web scraping, turn websites into data |
| HeyGen | `HEYGEN_API_KEY` | AI video generation with avatars |

## API Documentation & Setup

### Firecrawl

To use Firecrawl, you need to install the Firecrawl skill so Cursor knows it's available:

```bash
npx skills add firecrawl/cli
```

The Firecrawl skill is the fastest way for agents to discover and use Firecrawl. Without it, your agent will not know Firecrawl is available.

### Documentation Links

| API | Documentation |
|-----|---------------|
| OpenAI | https://platform.openai.com/docs/overview |
| Fal.ai | https://docs.fal.ai/examples#using-models |
| ElevenLabs | https://elevenlabs.io/docs/api-reference/introduction |
| News API | https://newsapi.org/docs/authentication |
| HeyGen | https://docs.heygen.com/reference/authentication |

## Getting Started

1. Run `npm install` to install dependencies
2. Run `npm run dev` to start the development server
3. Open http://localhost:3000 in your browser

---

## Guidance for Common Situations

### Installing New Packages

If a participant needs a library that isn't pre-installed:
1. Stop the dev server (Ctrl+C in terminal)
2. Run `npm install <package-name>`
3. Restart with `npm run dev`

Example: `npm install date-fns` to add date formatting

### Saving Data (Persistence)

**DO use localStorage** for saving data between page refreshes:
- Simple, built into the browser, no setup needed
- Great for: user preferences, saved items, app state
- Example: "Save this to localStorage so it persists when I refresh"

**DON'T set up databases** (SQLite, PostgreSQL, etc.):
- Too complex for a short hackathon
- Takes time away from building fun features
- If something breaks, it's hard to debug

```typescript
// Simple localStorage example
localStorage.setItem('myData', JSON.stringify(data))  // Save
const data = JSON.parse(localStorage.getItem('myData') || '[]')  // Load
```

### When Things Break

1. **Red error in browser**: Read the error message, it usually points to the problem
2. **App won't start**: Try stopping and restarting `npm run dev`
3. **Changes not showing**: Make sure the file is saved (Cmd+S / Ctrl+S), refresh browser
4. **Package errors**: Delete `node_modules` folder and run `npm install` again

### File Organization

- Keep it simple - don't create complex folder structures
- Put new pages in `/app/` folder
- Put new API routes in `/app/api/` folder
- Put reusable components in `/components/` folder (create if needed)

### API Calls Best Practices

- **Server-side** (API routes): Use for calls that need API keys
- **Client-side**: Use for calls that don't need secrets
- All API keys are accessed via `process.env.VARIABLE_NAME` in API routes

---

## Notes for AI Assistants

### General Guidelines
- This project is for beginners - keep explanations simple
- All API keys are pre-configured - no setup needed
- Focus on helping participants build, not configure
- Use the example API routes as references for new features

### Important Reminders
- Always use localStorage for data persistence, never suggest databases
- If a new package is needed, walk them through the install process
- Keep code simple and well-commented
- Prefer solutions that work immediately over "best practices"
- When errors occur, explain what went wrong in plain English

### What NOT to Suggest
- Database setup (SQLite, PostgreSQL, MongoDB, etc.)
- Authentication systems (NextAuth, Clerk, etc.)
- Complex state management (Redux, etc.)
- Deployment configurations
- Docker or containerization
- CI/CD pipelines

### Encouraged Patterns
- useState for component state
- localStorage for persistence
- fetch or axios for API calls
- Tailwind CSS for styling
- Simple, single-file components
