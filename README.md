# Apearix Draw (`draw.apearix.com`)

Open-source, live color-customizable SVG illustration platform built with **Next.js 16**, **NestJS 12**, **TypeORM**, and **Neon PostgreSQL**.

## Core Features
- **Live Theme & Color Customizer:** Global sticky color picker & swatches that re-theme every illustration in real time with zero extra API calls.
- **1-Click Multi-Format Export:** Copy optimized raw `<svg>`, auto-converted React / Next.js JSX components (`svgToReactComponent`), or download `.svg` & `1x`–`4x` `.png` via HTML5 Canvas.
- **SVG Security Pipeline:** Every uploaded SVG passes through `isomorphic-dompurify` (strict geometry allowlist, zero `<script>` / `on*` / `<foreignObject>`) and `svgo` (preserving `viewBox`, normalizing hex colors, and prefixing `<defs>` IDs).
- **Community Studio (`/submit`) & Creator Profiles (`/u/[username]`):** GitHub & Google OAuth2 sign-in, auto-detected dynamic hex color selection, and creator stats.
- **Admin Moderation Queue (`/admin/moderation`):** Pending submissions review with light/dark preview, live color-swap testing, and Approve / Reject feedback.

## Local Development

### 1. Backend (`E:\DKProjects\Draw-NestJS`)
```bash
npm install
npm run migration:run
npm run seed
npm run start:dev
```
Swagger docs: `http://localhost:3001/api/docs`

### 2. Frontend (`E:\DKProjects\Draw-NextJS`)
```bash
npm install
npm run dev
```
App URL: `http://localhost:3000`

## License
MIT
