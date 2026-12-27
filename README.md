# Coors Field · Mile High

A walkable 3D study of the Denver ballpark with a ten-pitch home run derby. [Download index.html](https://github.com/tbenitz/Coors-Stadium-Bob/raw/refs/heads/main/index.html) and open the saved file in Chrome with WebGL 2 enabled. All meshes, scripts and artwork are local. No server, API key, or separate asset download is needed.

![Overview of the ballpark](docs/overview.jpg)

## Take the long way in

Choose **Explore park** at 20th and Blake. Hold W from the initial position to walk through the left arch of Gate D. Follow the arrows straight ahead down the center aisle to home plate. The road and main concourse are 12 model meters above the diamond. Look toward the machine and head out to the mound.

The dugouts have openings at either end of their front rails. Walk behind the benches into the tunnel. Go through the clubhouse to reach the loading bays. The L-shaped lower corridor connects both clubhouses. Two outside stair runs inside the facade lead to club and upper levels. The Rooftop stairs begin near Gate A.

![Gate D](docs/gate-d.jpg)

| Control | Action |
| --- | --- |
| Drag on overview / wheel | Orbit / zoom |
| WASD or touch stick | Walk |
| Drag or arrow keys | Look |
| Shift | Run |
| M | Choose among 20 starting points |
| F, then Q / E | Fly or land, descend / ascend |
| Esc | Return to overview |
| Space, click or tap | Swing during a pitch |
| Help | Instructions and shadow toggle |

## Derby

The two-wheel machine feeds ten pitches. Time contact as the white pointer crosses green. Early contact pulls toward left field. Late contact sends the ball to right. The game integrates drag and gravity in 1/120 second steps and tests height at the intersection with the same fence polyline used to draw the wall. Distance is projected carry to ground level. The arcade scale of the ball and timing window are chosen for visibility and playability. The best round is stored locally when browser storage is available.

![View from the plate](docs/field.jpg)

## Modeling scope

This first geometry pass covers the bowl, three main seating levels, pavilion, Rockpile, right-field terrace, scoreboard, rock garden, bullpens, five gates, concourse, concessions, both dugouts and clubhouse interiors, and an approximation of the surrounding street grid, warehouses, parking lots, rail line, McGregor Square and skyline. Geometry and routes take priority over texture detail.

The field uses a 90 ft diamond, a 60 ft 6 in pitching distance rounded to 18.44 m and the published 347 / 390 / 415 / 375 / 350 ft outfield references with a deeper 424 ft feature. The plan was interpreted visually. The angular interpolation between wall markers, heights, aisle spacing, facade bays and neighboring architecture are approximate. The lower-level layout is fictional. Some scenery and furniture have simplified collision. Individual suites, concession interiors and surrounding building interiors are outside this pass. This unofficial model is unsuitable for real-world navigation.

### Sources

- [Rockies main concourse plan](https://content.mlb.com/documents/9/5/8/304313958/main_concourse_model.pdf)
- [MLB field diagrams and ground rules](https://img.mlbstatic.com/mlb-images/image/upload/mlb/qvfhovb4vbfohisbdaas.pdf)
- [Rockies ballpark guide and gates](https://www.mlb.com/rockies/ballpark/information/guide)
- [MLB field dimensions and landscape](https://www.mlb.com/news/featured/coors-field-guide-capacity-seating-chart-parking-and-more)
- [The Rooftop](https://www.mlb.com/rockies/ballpark/rooftop/faq)

## Rebuild

[Bob](https://github.com/Bndrwe/bob/tree/3cf0390702a8fcc2bcec4c53d822e604b845525a) creates the stepped concrete geometry, cut masonry arches, floodlight gantries and pitching machine. The source scripts and generated [seating bowl GLB](model/bowl.glb) are in model/. The GLB contains the structural tiers only. Three.js assembles the complete scene in index.html. The compact mesh cache in src/bob.json is checked in so front-end changes can be built without Bob.

Use Node 20 or newer. Python 3 and the Bob executable are needed when rebuilding the structural model. Point BOB to an absolute path or put bob on PATH.

```sh
npm ci
BOB=/absolute/path/to/bob npm run model
npm run build
```

The script checks the Bob report for non-watertight parts. Bob can report near-contact advisories for separate decorative trim and lamp parts. These are independent solids. Coordinates are in meters with positive Z up and home plate at the origin.

To run the automated routes and scoring checks, install Python Playwright and Chromium, then run the test script. Set CHROME to a Chromium executable if using a system installation.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
npm test
```

The test build disables drawing during the simulation. It checks spawn points, continuous routes, a fixed-timing ten-homer round, foul and short-hit classifications and replay. The release build also received a separate Chromium smoke test with WebGL rendering enabled.
