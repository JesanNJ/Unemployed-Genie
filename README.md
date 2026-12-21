# LAYZ AI – Autonomous Web Intelligence

**Tagline:** *You Think It. LAYZ Does It.*

LAYZ AI is an AI-first, autonomous Agentic AI Chrome Extension (Manifest V3) powered by a Python FastAPI backend and OpenAI tool calling. Unlike traditional browser automation tools, LAYZ AI does **not** use hardcoded website workflows, fixed XPath/CSS selectors, or site-specific scripts. Instead, it dynamically observes any webpage, reasons about available interactive elements, plans steps, acts via generic browser tools, verifies outcomes, and replans on errors.

## Architecture

- **Continuous Agentic Loop (`backend/app/agent.py`):**
  `UNDERSTAND → REASON → PLAN → ACT → OBSERVE → VERIFY → REPLAN`
- **Generic Browser Interaction Engine (`extension/src/content/content-script.ts` & `extension/src/background/service-worker.ts`):**
  Dynamically discovers interactive elements (`find_interactive_elements`), reads visible content (`read_page_content`), inspects DOM (`inspect_dom`), clicks, types, selects dropdowns, scrolls, navigates, manages tabs, and captures screenshots.
- **Security & Control (`backend/app/security.py`):**
  Prompt-injection sanitization, URL scheme validation, CAPTCHA/MFA gate detection (never bypassed), and explicit user confirmation for irreversible/high-risk actions (e.g., checkout, place order, payments).
- **UI (`extension/src/`):**
  React + TypeScript + Tailwind CSS + Zustand side panel with dark/light themes, floating assistant pulse, voice input/output (Web Speech API), Execution Dashboard, and Memory Inspector.

## Installation & Setup

### 1. Backend (Python FastAPI)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
copy .env.example .env   # Add your OPENAI_API_KEY
uvicorn app.main:app --host 127.0.0.1 --port 8765 --reload
```

### 2. Chrome Extension (React + TypeScript + Vite)

```bash
cd extension
npm install
npm run build
```

Load the built extension in Chrome:
1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** and select `extension/dist`
4. Click the **LAYZ AI** extension icon to open the Side Panel.

## Testing

### Backend Unit Tests
```bash
cd backend
pytest
```

### End-to-End Verification
1. Start the FastAPI backend (`uvicorn app.main:app --host 127.0.0.1 --port 8765`).
2. Open any website in Chrome and open the **LAYZ AI** side panel.
3. Verify the green connection indicator in the header.
4. Try a natural-language or voice command (e.g., *"Find me a wireless mouse under ₹1,000 on Amazon and compare the top options"*).
5. Monitor the **Execution** tab for live `UNDERSTAND → REASON → PLAN → ACT → OBSERVE → VERIFY` updates and the **Memory** tab for contextual state.
