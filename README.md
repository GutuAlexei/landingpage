# SolidusGrid Corporate Website

Professional multi-page corporate B2B website for SolidusGrid - a Data Infrastructure Agency providing managed human-in-the-loop services.

## Tech Stack

- **Framework**: SvelteKit (latest) with TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Icons**: lucide-svelte
- **Deployment**: Vercel (adapter-vercel configured)

## Design System

### Brand Identity
- **Vibe**: Industrial, Secure, "Big 4" Consulting Firm aesthetic
- **Positioning**: Premium, trustworthy, enterprise-focused

### Color Palette
- **Primary Backgrounds**: Deep Navy (#0F172A), Slate (#1E293B), White
- **Text**: Dark Slate (#334155) for body, White for headers on dark backgrounds
- **Accents**: Trustworthy Blue (#2563EB), Muted Grey (#94A3B8)
- **Typography**: Inter (via Google Fonts)

## Project Structure

```
src/
├── routes/
│   ├── +layout.svelte          # Global layout with navbar & footer
│   ├── +page.svelte            # Homepage
│   ├── infrastructure/
│   │   └── +page.svelte        # Services page
│   ├── careers/
│   │   └── +page.svelte        # Careers page
│   └── company/
│       └── +page.svelte        # Company/About page
├── app.css                     # Tailwind config & global styles
└── app.html                    # HTML template
```

## Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Services

The site showcases four core infrastructure services:

1. **Commercial Data Validation** - B2B lead verification and contact enrichment
2. **Trust & Safety Infrastructure** - 24/7 content moderation and platform safety
3. **Digital Asset Operations** - Virtual economy and gaming platform verification
4. **RLHF & Data Annotation** - AI training data and human feedback infrastructure

## Deployment

Configured for Vercel deployment using `@sveltejs/adapter-vercel`.

## Legal & Compliance

Footer includes required legal documentation:
- Privacy Policy
- Data Processing Agreement (DPA)
- Modern Slavery Statement
- Terms of Service

Compliance badges:
- ISO 27001
- GDPR
- SOC 2 Type II

## Company Information

**SolidusGrid Ltd**  
71-75 Shelton Street  
London, WC2H 9JQ  
United Kingdom
