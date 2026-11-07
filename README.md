# Ink Current

A small portfolio for a fictional printmaker. Select one of three procedural prints, then drag across the image to uncover its second plate. The Reveal full plate control shows the same layer without dragging. Clear brush marks restores the initial print.

Open `index.html` in a modern browser. It works offline and uses no dependencies.

The general interaction of uncovering a second image was inspired by [YildizDikme/threejs-fluid-reveal-portfolio](https://github.com/YildizDikme/threejs-fluid-reveal-portfolio). The print generation, brush, layout, copy, and fictional portfolio were created independently for this demo.

## Local server and agent connection

Install Node 22 or newer and Git. From this repository run:

```sh
npm ci
npm start
```

Open the loopback URL printed by the command. The runtime is pinned to a specific revision of [Project Agent Bridge](https://github.com/Mert-Oezdemir/project-agent-bridge).

To connect an MCP-compatible agent, run `npm run mcp:config --silent` and add its `mcpServers` entry to your host. Run `npm run doctor` to see local project and account configuration.

Chrome or Edge is needed for agent browser controls. You can set `CHROME` in `.env`, or run `npx playwright install chromium` to install a browser.

Copy `.env.example` to `.env` before adding account settings. Keep `.env` local. Restart the runtime after changing it.
