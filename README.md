# static-sites

<img src="assets/logo.png" alt="static-sites icon" width="96">

Small static sites hosted on Cloudflare Workers. They are static files only,
except for one feed on `rwx.pw`, which a small script serves.
There is no build step: each directory is its own Worker, with its settings
in `wrangler.jsonc` and the files it serves in `public/`.

| Directory     | Sites                                                                                                       | What                                           |
|---------------|-------------------------------------------------------------------------------------------------------------|------------------------------------------------|
| `cdn.rwx.pw`  | <https://cdn.rwx.pw>                                                                                        | `images/pr.svg`, the BIMI logo of reuteras.net |
| `placeholder` | espressohouse.coffee, ongoing.today, reuteras.me, reuteras.net, reuteras.se, reuterås.se, each with `www.` | Placeholder page, `robots.txt`, `.well-known/` |
| `rwx.pw`      | <https://rwx.pw>                                                                                            | The same as `placeholder`, and `/feeds/it.xml` |

- `https://cdn.rwx.pw/images/pr.svg` is in the DNS record
  `default._bimi.reuteras.net`. Don't move or rename the file.
- `_headers` sets the response headers and `_redirects` the redirects.
- `404.html` is served for unknown paths (`not_found_handling`).
- `robots.txt` and `.well-known/` in `placeholder` and `rwx.pw` are copies of the files in
  [reuteras.com](https://github.com/reuteras/reuteras.com)
  (`content/extras/`). `security.txt` is signed: copy it, don't edit it.
  It expires 2027-12-23. Cloudflare's managed security.txt is off on purpose,
  because it can't serve a signed file, so ignore the "Security.txt not
  configured" insight.

## The feed on rwx.pw

[raindrop2rss](https://github.com/reuteras/raindrop2rss) runs on a server and
uploads `it.xml` to a Workers KV namespace when it has changed.
`rwx.pw/src/index.js` serves it at <https://rwx.pw/feeds/it.xml>. The address
is public and has subscribers: don't change it. The other files in
`rwx.pw/public/feeds/` make the feed readable in a browser and are copies of
`resources/` in raindrop2rss.

The first deploy creates the namespace (binding `FEEDS`). Until the first
upload the feed answers 503. raindrop2rss needs the namespace ID, the account
ID and an API token with the permission Workers KV Storage: Edit.

## Cloudflare settings

One Worker per directory, all connected to this repo (Workers & Pages →
the Worker → Settings → Build):

| Setting                      | Value                                                                              |
|------------------------------|------------------------------------------------------------------------------------|
| Worker name                  | `name` in `wrangler.jsonc`: `cdn-rwx-pw`, `static-sites` (for `placeholder`) or `rwx-pw` |
| Production branch            | `main`                                                                             |
| Builds for other branches    | Off                                                                                |
| Root directory               | The directory, for example `placeholder`                                           |
| Build command                | `exit 0`                                                                           |
| Deploy command               | `npx wrangler deploy` (the default)                                                |
| Build watch paths            | Include `<directory>/*`                                                            |

Custom domains of `static-sites`: all twelve names (`reuterås.se` as
`xn--reuters-jxa.se`).

## Checks

```bash
pre-commit run --all-files
diff -r placeholder/public/.well-known rwx.pw/public/.well-known    # no output
curl -sI https://cdn.rwx.pw/images/pr.svg    # Content-Type: image/svg+xml
```

## Issues

Open an issue for anything that is broken. Security problems: see
[SECURITY.md](SECURITY.md).
