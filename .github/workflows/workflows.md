# workflows

GitHub Actions workflows.

| File | Purpose |
| --- | --- |
| [deploy.yml](deploy.yml) | On a push to `master` that touches `site/**`: install, run unit tests, validate the report data, build with the Pages base path and deploy `site/dist/site/browser` to GitHub Pages. |

One-time repository setting: *Settings → Pages → Build and deployment → Source: GitHub Actions*.
See [DEPLOYMENT_GUIDE.md](../../docs/project/DEPLOYMENT_GUIDE.md).
