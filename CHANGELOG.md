# Changelog

## 2026-11-29 (update)
### Changed
- Email address removed from the site (footer, home, contact page, site links); visitors reach the owner via the contact form or LinkedIn. The footer links to /contact instead.
### Added
- Animated background (drifting gradient orbs and moving grid), fade-up page entrances, scroll-reveal sections, floating hero profile, shimmering name, hover zoom on card images. All animation is disabled under `prefers-reduced-motion`.

## 2026-11-29
### Added
- Image-rich card redesign: certification cards with badge images, YouTube video cards with thumbnails and category filter (`/youtube`), blog cards linking to posts (`/writing`).
- Contact page (`/contact`) with a form that emails the owner via Resend, plus direct email and LinkedIn links.
- YouTube and Medium RSS feeds read server-side (revalidated hourly); videos and posts are auto-categorised.
- Local profile photo and certification images under `website/public/`.
### Changed
- Canonical site URL is now `https://www.bhaiyasingh.com`.
- Navigation adds YouTube and Contact; Writing renamed Blog.
- Home page shows latest videos and posts and a contact call to action.
- Role shown as Lead AI Engineer @ Nagarro, Dubai.
### Fixed
- Undefined `gradient-text` class on projects and lab pages.
