backend
E:\DKProjects\Draw-NestJS
frontend
E:\DKProjects\Draw-NextJS
draw.apearix.com : Apearix Draw

final
2. Core Features (100% Working Product Scope)
Platform ko 3 main modules me divide karein taaki user experience fast rahe aur spam bhi control ho:

- Live Theme & Color Customizer (Killer Feature):
  - Top sticky bar me ek global Color Picker aur preset color swatches honge.
  - User jaise hi koi color select karega, poori gallery ki saari illustrations real-time me us brand color me change ho jayengi.
  - Copy ya download karne par user ko wahi customized color wala SVG milega.
- 1-Click Multi-Format Copy & Export:
  - Copy SVG: Direct raw <svg> code clipboard me copy (optimized aur customized color ke saath).
  - Copy JSX (React/Next.js): SVG attributes ko auto-convert karke (class to className, stroke-width to strokeWidth) ready-to-paste React component copy karne ka option.
  - Download SVG / PNG: Client-side HTML5 Canvas ke through .svg aur high-res .png (1x, 2x, 3x) export.
- Community Contribution Studio (/submit):
  - Logged-in users (GitHub ya Google OAuth se) apna .svg file drag-and-drop kar sakte hain ya raw SVG code paste kar sakte hain.
  - Upload karte hi system SVG ke main colors detect karega aur user ko choose karne dega ki kaunsa color "Dynamic/Customizable" banana hai.
- Moderation & Contributor Profiles:
  - Har naya user upload pehle pending state me jayega. Admin/Moderator approve karega tabhi public feed me dikhega (XSS aur broken SVGs rokne ke liye).
  - Har creator ka public profile (/u/username) hoga jisme unki approved illustrations, total copies, aur GitHub/portfolio link dikhega.
3. Database Schema (PostgreSQL + TypeORM)
PostgreSQL me clean relational schema rakhein taaki search, tag filtering, aur analytics fast chalein:

Table NameKey Columns & TypesPurposeusersid (UUID PK), name, username (unique), email, avatar_url, github_url, role (user, moderator, admin), created_atCreators aur admins ka datacategoriesid (Serial PK), name, slug (unique), icon_name, sort_orderTech, Finance, Empty States, People, SaaS etc.illustrationsid (UUID PK), title, slug (unique), sanitized_svg (TEXT), dynamic_color_hex (VARCHAR), view_box (VARCHAR), style (flat, outline, duotone, isometric), status (pending, approved, rejected), copies_count (INT), downloads_count (INT), category_id (FK), author_id (FK), created_atMain illustration storage aur metadatatagsid (Serial PK), name (unique), slug (unique)Searchable keywords (startup, 404, coding)illustration_tagsillustration_id (FK), tag_id (FK) — Composite PKFast many-to-many tag filteringlikesuser_id (FK), illustration_id (FK) — Composite PKUser bookmarks / saved collection
4. Backend Architecture (NestJS)
NestJS me clean modular structure rakhein: auth, users, illustrations, categories, svg-processor, aur admin.

SVG Security & Processing Pipeline (Sabse Zaroori Part)
User-uploaded SVGs me <script> tags ya onload/onerror attributes ke zariye XSS attack ho sakta hai. Isliye har upload ko database me save karne se pehle SvgProcessorService se guzarna mandatory rakhein:

1. Sanitization (isomorphic-dompurify): Saare malicious scripts, foreignObjects, aur event handlers strip karein. Sirf valid SVG geometry tags (path, rect, circle, g, defs, linearGradient) allow karein.
2. Optimization (svgo): Figma ya Illustrator se export hue extra comments, empty groups, aur heavy metadata ko clean karein (file size 50% tak kam ho jata hai).
3. Dynamic Color Tagging: User ne jo primary hex color select kiya hai (for example #6D28F5), use backend me store karein taaki frontend par string replacement se live color change ho sake.
Core REST API Endpoints
MethodEndpointAccessKaamGET/api/illustrationsPublicFilter by search, category, style, tag, aur paginationGET/api/illustrations/:slugPublicSingle illustration detail + creator info + similar SVGsPOST/api/illustrationsAuth (JWT)Naya SVG upload + auto sanitize/optimize + pending statusPATCH/api/illustrations/:id/metricPublic (Rate-limited)Copy ya Download button click hone par counter +1POST/api/illustrations/:id/likeAuth (JWT)Bookmark / Like togglePATCH/api/admin/illustrations/:id/statusAdminIllustration ko approved ya rejected mark karnaPOST/api/auth/githubPublicGitHub OAuth login (open-source community ke liye best)
5. Frontend Architecture (Next.js App Router + Tailwind CSS)
Next.js me SEO aur speed ke liye server page.tsx (metadata + initial SSR data) aur interactive client.tsx components ko alag rakhein:
- Live Color Swap Logic (Zero Lag):
  - Database se har illustration ke saath uska dynamic_color_hex aayega.
  - Frontend par ek lightweight helper function applyCustomColor(svgString, originalHex, selectedHex) banayein jo case-insensitive regex se originalHex ko user ke selectedHex se replace kar dega.
  - Isse ek hi SVG file hazaron colors me render hogi bina kisi extra API call ke.
- Illustration Card UI:
  - Clean light/dark toggleable preview box (taaki user check kar sake ki illustration dark mode website par kaisi dikhegi).
  - Card hover par sirf 2 crisp actions: Copy SVG (one-click clipboard + checkmark feedback) aur Inspect / Export modal.
- Export Modal:
  - Tab 1: Live Color Swatches + Copy SVG button.
  - Tab 2: Copy React JSX Component (syntax-highlighted code block).
  - Tab 3: Download .svg ya .png (1x, 2x, 4x resolution selector).
- Upload & Live Preview Page (/submit):
  - Left side: Drag-and-drop .svg uploader + Title, Category, Style, aur Tags form.
  - Right side: Live SVG preview + detected hex colors ke clickable pills jisse creator apna primary customizable color pick kar sake.
6. Step-by-Step Execution Roadmap
1. Phase 1 — Foundation & DB Setup: NestJS aur Next.js monorepo ya separate repos setup karein. PostgreSQL me TypeORM entities aur Swagger API docs configure karein.
2. Phase 2 — SVG Engine & Auth: SvgProcessorService (dompurify + svgo) likhein aur GitHub/Google OAuth + JWT auth implement karein.
3. Phase 3 — Seed Initial 30-50 Illustrations: Launch ke din platform khaali na dikhe, isliye pehle 30-50 clean, consistent style ki open-source illustrations khud seed karein.
4. Phase 4 — Next.js Gallery & Live Customizer: Home feed, category/style filters, global sticky color picker, aur 1-click Copy SVG / JSX modal build karein.
5. Phase 5 — Community Upload & Admin Panel: /submit creator flow aur /admin/moderation review queue jodein.
6. Phase 6 — SEO & Open-Source Launch: Har illustration page par dynamic OpenGraph images aur ImageObject JSON-LD schema lagayein, MIT License add karein, aur GitHub + Product Hunt par launch karein.

make 100% plain
draw.apearix.com : Apearix Draw

final
2. Core Features (100% Working Product Scope)
Platform ko 3 main modules me divide karein taaki user experience fast rahe aur spam bhi control ho:

- Live Theme & Color Customizer (Killer Feature):
  - Top sticky bar me ek global Color Picker aur preset color swatches honge.
  - User jaise hi koi color select karega, poori gallery ki saari illustrations real-time me us brand color me change ho jayengi.
  - Copy ya download karne par user ko wahi customized color wala SVG milega.
- 1-Click Multi-Format Copy & Export:
  - Copy SVG: Direct raw <svg> code clipboard me copy (optimized aur customized color ke saath).
  - Copy JSX (React/Next.js): SVG attributes ko auto-convert karke (class to className, stroke-width to strokeWidth) ready-to-paste React component copy karne ka option.
  - Download SVG / PNG: Client-side HTML5 Canvas ke through .svg aur high-res .png (1x, 2x, 3x) export.
- Community Contribution Studio (/submit):
  - Logged-in users (GitHub ya Google OAuth se) apna .svg file drag-and-drop kar sakte hain ya raw SVG code paste kar sakte hain.
  - Upload karte hi system SVG ke main colors detect karega aur user ko choose karne dega ki kaunsa color "Dynamic/Customizable" banana hai.
- Moderation & Contributor Profiles:
  - Har naya user upload pehle pending state me jayega. Admin/Moderator approve karega tabhi public feed me dikhega (XSS aur broken SVGs rokne ke liye).
  - Har creator ka public profile (/u/username) hoga jisme unki approved illustrations, total copies, aur GitHub/portfolio link dikhega.
3. Database Schema (PostgreSQL + TypeORM)
PostgreSQL me clean relational schema rakhein taaki search, tag filtering, aur analytics fast chalein:

Table NameKey Columns & TypesPurposeusersid (UUID PK), name, username (unique), email, avatar_url, github_url, role (user, moderator, admin), created_atCreators aur admins ka datacategoriesid (Serial PK), name, slug (unique), icon_name, sort_orderTech, Finance, Empty States, People, SaaS etc.illustrationsid (UUID PK), title, slug (unique), sanitized_svg (TEXT), dynamic_color_hex (VARCHAR), view_box (VARCHAR), style (flat, outline, duotone, isometric), status (pending, approved, rejected), copies_count (INT), downloads_count (INT), category_id (FK), author_id (FK), created_atMain illustration storage aur metadatatagsid (Serial PK), name (unique), slug (unique)Searchable keywords (startup, 404, coding)illustration_tagsillustration_id (FK), tag_id (FK) — Composite PKFast many-to-many tag filteringlikesuser_id (FK), illustration_id (FK) — Composite PKUser bookmarks / saved collection
4. Backend Architecture (NestJS)
NestJS me clean modular structure rakhein: auth, users, illustrations, categories, svg-processor, aur admin.

SVG Security & Processing Pipeline (Sabse Zaroori Part)
User-uploaded SVGs me <script> tags ya onload/onerror attributes ke zariye XSS attack ho sakta hai. Isliye har upload ko database me save karne se pehle SvgProcessorService se guzarna mandatory rakhein:

1. Sanitization (isomorphic-dompurify): Saare malicious scripts, foreignObjects, aur event handlers strip karein. Sirf valid SVG geometry tags (path, rect, circle, g, defs, linearGradient) allow karein.
2. Optimization (svgo): Figma ya Illustrator se export hue extra comments, empty groups, aur heavy metadata ko clean karein (file size 50% tak kam ho jata hai).
3. Dynamic Color Tagging: User ne jo primary hex color select kiya hai (for example #6D28F5), use backend me store karein taaki frontend par string replacement se live color change ho sake.
Core REST API Endpoints
MethodEndpointAccessKaamGET/api/illustrationsPublicFilter by search, category, style, tag, aur paginationGET/api/illustrations/:slugPublicSingle illustration detail + creator info + similar SVGsPOST/api/illustrationsAuth (JWT)Naya SVG upload + auto sanitize/optimize + pending statusPATCH/api/illustrations/:id/metricPublic (Rate-limited)Copy ya Download button click hone par counter +1POST/api/illustrations/:id/likeAuth (JWT)Bookmark / Like togglePATCH/api/admin/illustrations/:id/statusAdminIllustration ko approved ya rejected mark karnaPOST/api/auth/githubPublicGitHub OAuth login (open-source community ke liye best)
5. Frontend Architecture (Next.js App Router + Tailwind CSS)
Next.js me SEO aur speed ke liye server page.tsx (metadata + initial SSR data) aur interactive client.tsx components ko alag rakhein:
- Live Color Swap Logic (Zero Lag):
  - Database se har illustration ke saath uska dynamic_color_hex aayega.
  - Frontend par ek lightweight helper function applyCustomColor(svgString, originalHex, selectedHex) banayein jo case-insensitive regex se originalHex ko user ke selectedHex se replace kar dega.
  - Isse ek hi SVG file hazaron colors me render hogi bina kisi extra API call ke.
- Illustration Card UI:
  - Clean light/dark toggleable preview box (taaki user check kar sake ki illustration dark mode website par kaisi dikhegi).
  - Card hover par sirf 2 crisp actions: Copy SVG (one-click clipboard + checkmark feedback) aur Inspect / Export modal.
- Export Modal:
  - Tab 1: Live Color Swatches + Copy SVG button.
  - Tab 2: Copy React JSX Component (syntax-highlighted code block).
  - Tab 3: Download .svg ya .png (1x, 2x, 4x resolution selector).
- Upload & Live Preview Page (/submit):
  - Left side: Drag-and-drop .svg uploader + Title, Category, Style, aur Tags form.
  - Right side: Live SVG preview + detected hex colors ke clickable pills jisse creator apna primary customizable color pick kar sake.
6. Step-by-Step Execution Roadmap
1. Phase 1 — Foundation & DB Setup: NestJS aur Next.js monorepo ya separate repos setup karein. PostgreSQL me TypeORM entities aur Swagger API docs configure karein.
2. Phase 2 — SVG Engine & Auth: SvgProcessorService (dompurify + svgo) likhein aur GitHub/Google OAuth + JWT auth implement karein.
3. Phase 3 — Seed Initial 30-50 Illustrations: Launch ke din platform khaali na dikhe, isliye pehle 30-50 clean, consistent style ki open-source illustrations khud seed karein.
4. Phase 4 — Next.js Gallery & Live Customizer: Home feed, category/style filters, global sticky color picker, aur 1-click Copy SVG / JSX modal build karein.
5. Phase 5 — Community Upload & Admin Panel: /submit creator flow aur /admin/moderation review queue jodein.
6. Phase 6 — SEO & Open-Source Launch: Har illustration page par dynamic OpenGraph images aur ImageObject JSON-LD schema lagayein, MIT License add karein, aur GitHub + Product Hunt par launch karein.

do not do coding pahle palin banao.

db connect crediencetial
E:\DKProjects\Draw-NestJS\.env

our predefined global.css
E:\DKProjects\Draw-NextJS\src\app\globals.css

make 100% plain banao. ishme 
E:\DKProjects\Draw-NextJS\plain.md 
