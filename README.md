# TRENDY

**Full-stack web application that generates YouTube thumbnails with generative AI.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-client%20%2B%20server-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%209-47A248?logo=mongodb&logoColor=white)
![Vertex AI](https://img.shields.io/badge/Vertex%20AI-Gemini%202.5%20Flash%20Image-4285F4?logo=googlecloud&logoColor=white)

[Architecture](#architecture) · [Getting started](#getting-started)

![Thumbnail generation page](docs/screenshots/generate.png)

## Overview

A good thumbnail usually takes design skill, time or money. General-purpose image generators help, but they leave the user to write a detailed prompt. TRENDY replaces most of that with a few choices (title, style, color scheme, aspect ratio) and composes the prompt on the server.

Users can generate a thumbnail from scratch, rework an existing one, keep a personal history and preview a result inside a simulated YouTube feed.

TRENDY was built as my End-of-Year Project (PFA) in Software Engineering at ISIMG, University of Gabès (2025/2026).

## Features

- **Generation** with 5 visual styles, 8 color schemes, 3 aspect ratios (16:9, 1:1, 9:16) and optional free-text instructions.
- **Photo integration:** an uploaded portrait is sent to the model together with the text prompt.
- **Creator-inspired presets:** MrBeast, MKBHD, PewDiePie, Veritasium, Joe Rogan, beIN SPORTS and UFC.
- **Recreation:** start from an uploaded image, an image URL or a YouTube video link, then describe the changes in plain language.
- **YouTube preview:** see the thumbnail in a feed-like layout.
- **Accounts and history:** register, log in, browse, download and delete your thumbnails.

## Screenshots

### Landing page

![Landing page](docs/screenshots/landing.png)
### Generation 
![Generation samples](docs/screenshots/image.png)
## Architecture

A React single-page application talks to an Express REST API, which coordinates the model, image storage and database.

```mermaid
flowchart TB
    U([User])

    subgraph CLIENT["Client: React + Vite"]
        PAGES["Pages<br/>Generate · Recreate<br/>My Generations · Preview"]
        CTX["Auth context"]
        AXIOS["Axios client<br/>withCredentials"]
    end

    subgraph SERVER["Server: Node.js + Express"]
        ROUTES["Routes<br/>auth · thumbnail · user"]
        GUARD["protect middleware"]
        CTRL["Controllers"]
        PROMPT["Prompt builder"]
    end

    subgraph EXTERNAL["External services"]
        GEMINI["Gemini 2.5 Flash Image<br/>on Vertex AI"]
        CLOUD["Cloudinary"]
    end

    DB[("MongoDB<br/>users · thumbnails · sessions")]

    U --> PAGES
    PAGES --> CTX
    PAGES --> AXIOS
    CTX --> AXIOS
    AXIOS <-->|"REST + session cookie"| ROUTES
    ROUTES --> GUARD
    ROUTES -->|"register · login"| CTRL
    GUARD --> CTRL
    CTRL --> PROMPT
    PROMPT --> GEMINI
    CTRL -->|"upload image"| CLOUD
    CTRL <--> DB
    ROUTES <-->|"session store"| DB
```

## How it works

### Generation pipeline

```mermaid
sequenceDiagram
    autonumber
    participant C as React client
    participant A as Express API
    participant D as MongoDB
    participant G as Gemini (Vertex AI)
    participant S as Cloudinary

    C->>A: POST /api/thumbnail/generate
    A->>A: Check session
    A->>D: Create record (isGenerating = true)
    A->>A: Compose prompt
    A->>G: Prompt + optional photo
    G-->>A: Image as Base64
    A->>A: Decode and write temporary file
    A->>S: Upload file
    S-->>A: Image URL
    A->>D: Save URL (isGenerating = false)
    A-->>C: Thumbnail object
    A->>A: Delete temporary file
    C->>A: GET /api/user/thumbnail/:id
    A-->>C: Thumbnail to display
```

The record is created **before** the model is called, so a generation has an identity and a visible state while it is in progress.

### Prompt composition

The server assembles the prompt in layers instead of forwarding raw user text.

```mermaid
flowchart TD
    A["Style descriptor + video title"] --> B["Color scheme descriptor<br/>(if selected)"]
    B --> C["User instructions<br/>(if any)"]
    C --> D["Aspect ratio + click-through guidance"]
    D --> E["Creator preset guide<br/>(if selected)"]
    E --> F["Photo integration instruction<br/>(if a photo is attached)"]
    F --> G(["Request to Gemini"])
```

| Style | Direction encoded in the prompt |
|---|---|
| Bold & Graphic | Bold typography, high contrast, expressive faces, dramatic lighting |
| Tech/Futuristic | Digital UI elements, glowing accents, holographic effects |
| Minimalist | Simple shapes, negative space, one clear focal point |
| Photorealistic | Natural skin tones, DSLR look, shallow depth of field |
| Illustrated | Stylized characters, bold outlines, vector or cartoon art |

### Recreation flow

```mermaid
flowchart TD
    START(["Image + change request"]) --> SRC{"Image source?"}
    SRC -->|"File upload"| B64["Client encodes to Base64"]
    SRC -->|"Image URL"| FETCH["Server fetches the image"]
    SRC -->|"YouTube link"| YT["Client resolves the video's<br/>thumbnail URL"]
    YT --> FETCH
    B64 --> REC["Create record"]
    FETCH --> REC
    REC --> GEM["Gemini edits the image using<br/>instruction, style, colors, ratio"]
    GEM --> UP["Upload to Cloudinary"]
    UP --> SAVE(["Save URL and return"])
```

### Authentication

Authentication is session-based. The browser holds only a session cookie (7-day lifetime) and session data stays in MongoDB.

```mermaid
sequenceDiagram
    actor U as User
    participant C as React client
    participant A as Express API
    participant D as MongoDB

    U->>C: Email and password
    C->>A: POST /api/auth/login
    A->>D: Find user by email
    D-->>A: User with password hash
    A->>A: bcrypt.compare
    alt Valid credentials
        A->>D: Store session
        A-->>C: Session cookie + public profile
    else Invalid credentials
        A-->>C: 400 Invalid credentials
    end
    C->>A: Later request with cookie
    A->>D: Load session
    A->>A: protect middleware
    A-->>C: Response, or 401 if not logged in
```

## Data model

```mermaid
erDiagram
    USER ||--o{ THUMBNAIL : owns
    USER ||..o{ SESSION : "referenced by"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password "bcrypt hash"
        date createdAt
        date updatedAt
    }
    THUMBNAIL {
        ObjectId _id PK
        string userId FK
        string title
        string style "enum"
        string aspect_ratio "enum"
        string color_scheme "enum"
        boolean text_overlay
        string user_prompt
        string image_url
        boolean isGenerating
    }
    SESSION {
        string _id PK
        object session "holds userId"
        date expires
    }
```

Image files live in Cloudinary. MongoDB stores only their URLs and the generation settings.

## API reference

| Method | Endpoint | Purpose | Session required |
|---|---|---|---|
| POST | `/api/auth/register` | Create an account | No |
| POST | `/api/auth/login` | Log in | No |
| GET | `/api/auth/verify` | Return the current user | Yes |
| POST | `/api/auth/logout` | Destroy the session | Yes |
| POST | `/api/thumbnail/generate` | Generate a thumbnail | Yes |
| POST | `/api/thumbnail/recreate` | Rework a supplied image | Yes |
| DELETE | `/api/thumbnail/delete/:id` | Delete one of your thumbnails | Yes |
| GET | `/api/user/thumbnails` | List your thumbnails | Yes |
| GET | `/api/user/thumbnail/:id` | Get one of your thumbnails | Yes |

**Generate body:** `title`, `style`, `aspect_ratio`, `color_scheme`, `prompt`, `text_overlay`, `user_photo`, `user_photo_mime`, `creator_style`

**Recreate body:** `edit_instruction`, then either `image_url` or `image_base64` with `image_mime`, plus `style`, `aspect_ratio`, `color_scheme`

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite 7, Tailwind CSS 4, React Router 7, Motion, Axios |
| Backend | Node.js, Express 5, TypeScript (run with tsx) |
| Data | MongoDB, Mongoose 9 |
| Authentication | express-session, connect-mongo, bcrypt |
| AI | Gemini 2.5 Flash Image on Vertex AI, `@google/genai` SDK |
| Media | Cloudinary |

## Project structure

```text
TRENDY/
├── client/
│   └── src/
│       ├── assets/        # types, presets, preview template
│       ├── components/    # selectors, upload, preview panel, navigation
│       ├── configs/       # Axios instance
│       ├── context/       # authentication state
│       ├── data/          # landing page content
│       ├── pages/         # Home, Generate, Recreate, MyGeneration, YtPreview
│       └── sections/      # landing page sections
├── server/
│   ├── configs/           # Vertex AI and database setup
│   ├── controllers/       # auth, thumbnail, user logic
│   ├── middlewares/       # session guard
│   ├── models/            # User, Thumbnail
│   ├── routes/            # REST routes
│   └── server.ts          # entry point
└── docs/                  # project report and screenshots
```

## Getting started

### Prerequisites

- Node.js 20.19+ or 22.12+
- A MongoDB database (local or Atlas)
- A Google Cloud project with Vertex AI enabled, plus credentials allowed to use it
- A Cloudinary account

### 1. Clone and install

```bash
git clone https://github.com/mohamedkrouf/TRENDY.git
cd TRENDY
(cd server && npm install)
(cd client && npm install)
```

### 2. Configure the server

Create `server/.env`:

```env
PORT=3000
SESSION_SECRET=a_long_random_string
MONGODB_URI=your_mongodb_connection_string
GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/credentials.json
CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME
```

Then set your own `project` and `location` in `server/configs/ai.ts`. Never commit credential files.

### 3. Configure the client

Create `client/.env`:

```env
VITE_BASE_URL=http://localhost:3000
```

### 4. Run

```bash
# terminal 1
cd server && npm run server

# terminal 2
cd client && npm run dev
```

Open `http://localhost:5173`. If you serve the client from another origin, add it to the CORS list in `server/server.ts`.

## Evaluation

During the project, >10 generations were run across different titles, styles, color schemes, aspect ratios and photo uploads. Most completed in roughly 8 to 15 seconds, depending on prompt complexity and API latency.


## Limitations and next steps

This is an academic prototype, not a production service.

- Photorealistic faces can be inconsistent, and 9:16 compositions are less reliable than 16:9.
- The pricing section on the landing page is interface only. Billing and credits are not implemented.
- Deleting a thumbnail removes its database record, but the Cloudinary file remains.
- Production use would need automated tests, rate limiting, stricter input validation, content moderation and hardened cookie settings.
- Google has scheduled Gemini 2.5 Flash Image for retirement on **March 15, 2027**, so the model ID in `ThumbnailController.ts` will need updating.
- Planned directions: style personalization, multilingual prompt optimization and more export options.

## Author

**Mohamed Krouf** · [GitHub](https://github.com/mohamedkrouf)
