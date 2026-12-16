# Rolling Vault · Studio handoff

This folder supplies a portable simulation and TypeScript declarations. It is not a Studio project. Rendering, engine lifecycle, scene assets, audio playback and publishing still need an editor project.

## What Muse should send

Prefer a private GitHub repo accessible to the developer, with the baseline commit SHA. A ZIP of the same source works. Use a new solo template saved and reopened in the Studio build that will publish the game.

- Include the original *.genesys-project at the root, package.json, src/game.ts and the other source files it imports. Keep all original casing.
- Preserve the default assets/*.genesys-scene and its referenced assets and metadata. Keep existing tsconfig files, build scripts, package manager lockfile, workspace configuration and SDK ignore rules if present. Keep generated src/auto-imports.ts and src/game-data.ts only if already tracked. Never edit them.
- Exclude .engine, .editor, .dist, node_modules, .git, caches, build logs, personal paths, .cursor/mcp.json, .env files, registry credentials, tokens and signing files. If dependencies are local, send sanitized version information or the relevant public type declarations rather than private packages.
- Record Studio About version, OS, engine version from the project descriptor, installed @gnsx/genesys.js version or local reference, Node and pnpm versions, template name, and a clean build result. No guessed SDK pin. Confirm an unchanged template runs in Play before modifications.
- A manifest alone is useful for assessment. For source integration send the actual entry point, configuration, scene and dependencies. Do not replace the initial scene or generated files with fabricated JSON.

## Integration contract

Run these commands in the web repository with Node 24. Rebuild the module after any web gameplay changes.

    node studio/extract.mjs
    node --test tests/*.test.mjs

Copy RollingVault.js and RollingVault.d.ts together into a gameplay source folder if the template build bundles JS imports. Check the build output includes the module. Otherwise convert it to TypeScript against the template settings. Do not copy the extractor or web HTML into the scene.

    import { createHeist } from './RollingVault.js';
    const heist = createHeist((event, value) => console.log(event, value));
    heist.start(true);
    const frame = heist.step(1 / 60, {d:true});

Use one instance per solo session and call step with delta seconds. Map world X and Z to the 960 by 640 plaza using (x-480)/32 and (y-320)/32. Anchor walls at their centers and use w/32 and h/32 as footprint. The simulation owns collision. Do not integrate the same motion again in Studio physics. Only advance during play. Render the player, guards, loot, two lookout rings, alarm boundary x=510, van, tow and HUD from state. Hide taken loot. Reveal prices within 270 units after scouting, or everywhere with intel or during escape. The tow is a visual follower without separate wall collision. Replace the building with the mobile model when tow appears. Map banner, objective and sound events to Studio UI and audio.

Start with Quick Heist. For a campaign use start(false,'piggy') or start(false,'gem'). On bank display the receipt. For jobs 1 and 2 offer gear and next(gearId,target) or next('skip',target). Reject false. Job 3 forces the bank. Show the verdict from state.won and restart via start. Use fresh state references after restart. Studio lifecycle bindings and input APIs must be taken from the installed template.

## Verification gates

1. Muse builds the untouched template in Studio and records the version and commit.
2. Integrator adds the simulation and connects the scene, UI, controls and sound. Run pnpm build when the template defines it, then build and play in the editor. Check no missing scripts, dependencies or invisible camera.
3. Verify keyboard input, dash, both lookouts, guard pursuit, pig pickup, moving bank, van, failure timeout, restart, score and upgrades. Verify timeout cannot win, even above $6,000. Quick mode only requires delivery. Campaign requires delivery and $6,000.
4. Pham checks the build in the Studio client, publishes through Studio, opens the resulting link as a second player and checks a complete round. Use the Studio game link for the jam. Keep the web prototype separate.

[Project structure](https://studio-docs.sandbox.game/best-practices/project-structure) · [Project code fundamentals](https://studio-docs.sandbox.game/best-practices/project-code-fundamentals) · [Official jam](https://itch.io/jam/thesandbox-steal-a-game-jam)
