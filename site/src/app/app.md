# app

Angular application, organised as the Blueprint prescribes.

| Folder | Role |
| --- | --- |
| [core/](core/core.md) | App-wide singletons: report loading and mapping, site configuration |
| [shared/](shared/shared.md) | Generic reusable components and models |
| [layout/](layout/layout.md) | The frame: header, navigation, footer, not-found page |
| [features/](features/features.md) | One folder per page; no imports between features |

`app.routes.ts` lazy-loads each page; `app.config.ts` enables hash routing for GitHub Pages.
