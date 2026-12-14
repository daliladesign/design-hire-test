# design-hire-test
testing

## Design Hire

The hiring pipeline is a static app. Its HTML, CSS, JavaScript, fonts and sample portraits live in `dist/`. There is no build step.

For a local preview, run `python3 -m http.server 3000 --directory dist` and open [localhost](http://localhost:3000).

The app starts with fictional profiles. Edits are stored in the browser. Keep real candidate data and credentials out of this public repository.

## Publishing

Push or merge changes to `main` under `dist/`. The private Design Hire Site checks that folder hourly. It publishes the latest snapshot when the files have changed, so several commits may ship together. Documentation changes outside `dist/` do not trigger a release.

The publishing task validates the HTML entry point and JavaScript syntax before uploading. If a check fails, fix the affected files on `main`. To roll back a release, revert the relevant commit on GitHub. The private Site keeps its hosting configuration and deployment credentials separate from this repository.
