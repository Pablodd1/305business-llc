# Deployment verification — release checklist

- Verify /projects/ responds 200 and lists 45 nonduplicated records (27 ventures + 18 showcase entries); verify search and category filters.
- Confirm /projects/jefecito-ai.html and /projects/argus-ai.html render and link from the homepage horizontal-scroll showcase.
- Confirm /ventures/ lists 27 items and each sale card shows cash ask and 18-month total.
- Verify all 27 venture detail pages show financing total and no unsupported replacement cost claims.
- Verify HTTPS, mobile layout, browser console, accessibility focus and all links.
- Confirm 305business.llc DNS/alias points to the production deployment, not a preview. Prior Vercel READY results had target=null.
- Do not claim production deployed from GitHub merge or Vercel preview build alone.

Pre-review: /ventures/ was accessible in the public web fetch; /projects/ was not fetchable. This is not proof of HTTP 404; investigate domain mapping and build.
