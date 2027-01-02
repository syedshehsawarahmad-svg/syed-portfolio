# Project 02 · Dynamic portfolio

A responsive portfolio for Syed Shehsawar Ahmad and a separate owner-only content studio.

- **Public portfolio:** https://syed-dynamic-portfolio.vercel.app/
- **Owner studio:** https://syed-dynamic-portfolio.vercel.app/admin
- **Original static project:** repository root (unchanged).

## Owner guide

1. Open /admin, choose Sign in with GitHub, copy the displayed code and open GitHub's authorization page.
2. Authorize with the portfolio owner's GitHub account; the studio verifies the numeric account ID. No repository permission is requested.
3. Choose a section. Add, edit, reorder, hide or delete entries. Upload a portrait, project image, certificate image/PDF or résumé (maximum 2.8 MB per upload).
4. Select Publish changes. Changes are stored in private Vercel Blob storage and shared across devices. Unpublished edits stay in the browser tab.
5. Export draft JSON before large edits. Import a previous JSON backup to restore content, then publish. A JSON backup retains media references, not independent copies of the original files.

The original site was used for the initial public content; certificate images and résumé are not fabricated. Hidden and deleted entries are excluded from public responses after publishing. Previously uploaded files remain in private storage to support restoration. The original static website remains independently deployed.

## Architecture

- `public/`: responsive visitor view and dashboard.
- `api/`: Node.js Vercel Functions (portfolio, session, upload, private-media delivery).
- `lib/`: content schema, OAuth session handling, seed data and storage.
- `test/`: validation and security tests.
- `vercel.json`: output, admin rewrite and security headers.

## Deployment

Vercel project root: `projects/02-dynamic-portfolio`; framework: Other; static output: `public`; Node 24. Connect a private Vercel Blob store. Configure `SESSION_SECRET` (cryptographically random, 32+ characters) and `GITHUB_CLIENT_ID` (a GitHub OAuth app with device flow enabled). Keep secrets in Vercel environment variables only. No OAuth client secret is needed with device authorization.

Run `npm install` and `npm test` for local checks. Vercel deployment is required for real cloud storage and HTTPS owner sign-in. For an independent copy, change the owner ID in `lib/auth.js` and the seed data and register your own GitHub OAuth app.

Owner content uses an encrypted, HttpOnly, Secure, same-site session cookie, same-origin writes, validated URLs and data, file signature checks, and private media delivery. An edit version check rejects stale drafts; it is not a transactional multi-user database.
