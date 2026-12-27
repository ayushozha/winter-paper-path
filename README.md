# Paper Path

Turn a community schedule into readable handouts in English and Spanish. Preview every page and catch missing translations before printing.

[Open Paper Path](https://winterlabs.srv1165436.hstgr.cloud/paper-path/) · [Watch the 47-second film](https://winterlabs.srv1165436.hstgr.cloud/paper-path/watch.html) · [Read the project notes](projects/paper-path/README.md)

[![Paper Path film poster](projects/paper-path/poster.jpg)](https://winterlabs.srv1165436.hstgr.cloud/paper-path/watch.html)

Built for [Code for Humanity](https://code-for-humanity.devpost.com/). OpenAI Codex developed the project and tests at Ayush Ojha’s request. See the [full credits and limitations](projects/paper-path/README.md) for the methods, data and tools used.

## Run locally

Use Node.js 22 or newer and Python 3.12 from the repository root. The browser build uses Node's built-in modules.

```sh
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:8090/paper-path/). The server binds to loopback. The film streams from Winter Labs.

## Browser checks

In a Python virtual environment, run these commands after the build. The test starts its own server for desktop and mobile checks.

```sh
python -m pip install -r test/requirements.txt
python -m playwright install chromium
python test/flows.py paper-path
```

To test the hosted app and film playback, run `python test/flows.py paper-path --url https://winterlabs.srv1165436.hstgr.cloud --video`.

## Source and film

The [application source](projects/paper-path/) matches the [deployed project snapshot](https://github.com/ayushozha/winter-labs-2026/tree/6228d6500c1322fc4f038a269b701190396a81d3/projects/paper-path/) byte for byte. The per-project build and test runner are adapted for this repository.

The [Motion Studio composition](https://github.com/ayushozha/winter-labs-2026/tree/6228d6500c1322fc4f038a269b701190396a81d3/motion/paper-path) includes the creative brief and render checks. [Download the MP4](https://winterlabs.srv1165436.hstgr.cloud/films/paper-path.mp4) or read the [captions](projects/paper-path/captions.vtt). The film’s SHA-256 digest is `3b1731f0c6f204e03398f44ee6b1f1b592458abf9732f080f9b5d9af060670d2`.
