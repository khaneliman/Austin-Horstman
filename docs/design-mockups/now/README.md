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

The mockup and the Angular page share the [Orbit renderer](../../../WebApp/src/app/now/orbit-renderer.ts),
[public merge snapshot and editorial picks](../../../WebApp/README.md#orbit-on-now).
The picks let smaller projects be featured regardless of merge volume. On the Angular
page, `/` opens site search. Use **Find a repo** to search within Orbit.
