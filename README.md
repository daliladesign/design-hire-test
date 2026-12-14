# design-hire-test
testing

## Design Hire

The hiring pipeline is a static app. Its HTML, CSS, JavaScript, fonts and sample portraits live in `dist/`. There is no build step.

For a local preview, run `python3 -m http.server 3000 --directory dist` and open [localhost](http://localhost:3000).

The app starts with fictional profiles. Edits are stored in the browser. Keep real candidate data and credentials out of this public repository.

## Publishing

Publishing is manual. The private Design Hire Site uses the files in `dist/` on `main`. Pushing to GitHub alone leaves the live Site unchanged.
