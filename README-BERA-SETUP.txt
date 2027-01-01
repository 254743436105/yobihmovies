YOBIHMOVIES — BERA integration

Files added/updated:
- bera.html
- lib/handlers/bera.js
- api/[...path].js (adds the /api/bera dispatcher route; existing routes retained)
- index.html (adds a BERA Movies link; existing app layout retained)
- .env.example (documents BERA variables; contains no real key)

Vercel Environment Variables:
BERA_API_KEY = your actual BERA API key
BERA_API_BASE = https://api.beratech.loc.cc

Set both for Production (and Preview if you test Preview), Save, then Redeploy.
Do not put bera.html or the real API key in Environment Variables.

Open the BERA page at /bera.html.

Important:
The integration assumes BERA supports the endpoint paths in lib/handlers/bera.js:
/api/movies/home, /api/movies/search, /api/movies/play/{id},
/api/movies/download/movie/{id}, and the listed TV season/episode paths.
The BERA provider's own API documentation must confirm these paths and the response shape.
A 502 returned by the upstream provider cannot be fixed by changing the frontend alone.
