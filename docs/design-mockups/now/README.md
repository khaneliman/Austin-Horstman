# /now: Orbit and Merge City

Can a map keep small projects visible as more repositories join it? Both views use
the same selection, featured work and archive. Try switching views with `neotest-nix` selected.
Its one merged pull request sits alongside Nixpkgs’ 962.

With WebApp dependencies installed, run `bun docs/design-mockups/now/build.mjs` at the repository
root. Open `output/playwright/now-atlas/index.html` directly. The mockup works offline; the
repository, pull request and portfolio links open their real destinations.

- **Orbit:** Each planet is a repository. The stars in its trail are individual merged pull requests.
- **Merge City:** Each building is a repository. Height compresses the range of merge counts;
  windows are decorative. Use Top view to see roofs hidden by taller neighbors.
- **Explore:** Drag or use the arrow keys to rotate. Use + and - to zoom around the selection,
  Home to reset the camera, or / to find any repository. Hide labels to pick small targets.
  Select a year on a project's activity chart to browse its merges for that year.

The [Orbit dataset](../../../WebApp/src/app/now/merges.json) is a dated snapshot of
[public merged pull requests by khaneliman](https://github.com/search?q=is%3Apr+is%3Apublic+is%3Amerged+author%3Akhaneliman&type=pullrequests),
including personal repositories. Repository names are ordered by merge count. Rows are newest
first: repository index, pull request number, UTC merge date and title. This is not a count of
commits, issues or reviews. The mockup does not update the production counter.

The mockup and the Angular page share the snapshot, editorial picks and case-study notes.
The picks let smaller projects be featured regardless of merge volume.
