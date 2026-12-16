# STEAL A BANK

Quick heist starts at the bank. Deliver the building to win and aim for $6,000 for S rank. Best winning hauls are stored locally per mode.

In the campaign, two raids pay for gear. On job three, take the golden pig and tow the bank back to the green van. Deliver the building AND bank $6,000 across all three jobs to win.

Open index.html locally. No build or dependencies. This is the web prototype, pending a separate build and publication in The Sandbox Studio. Earlier design notes and screenshots describe the original prototype.

## How to play

- WASD or arrows to move, Shift or Space to dash, C to sneak, Q to use an equipped decoy.
- Pick Piggy Corner for the open road or Gem Vault for better loot and a roadblock.
- North lookout reveals all prices. South lookout refreshes dash on alarm.
- Collect by touching loot. Weight reduces speed. Job three reserves six units for the pig.
- After picking up loot, cross the orange line toward the van or press E to start pursuit. The pig starts it immediately. Being fully spotted during Grab also triggers pursuit.
- Escape in 12 seconds. You can keep collecting on the way. A catch costs half the exposed cash during pursuit. The rolling vault protects $2,000 from guards. Timeout pays 20% and never delivers the building.
- Gear uses separate credits after jobs one and two. Skip to save credits. Job three always targets the bank.

## Verification

Run `node --test tests/*.test.mjs`. The game tests execute the inline game script with a simulated DOM and drawing surface. They do not check browser rendering, sound or human difficulty.

## Studio build priorities

1. Build the final job first. Prove pickup, building movement, a visible empty lot, one patrol, pursuit, van delivery and failure restart in the editor.
2. Add the two approach choices and a gear reward. Keep the finale playable on its own if earlier raids have to be cut.
3. Test in the published Studio client with new players. Record time to understand the objective, timeouts, catches, delivery rate, score and voluntary replays. Rebalance the timer for Studio distances.

The [Studio handoff](studio/README.md) contains the portable gameplay module, dependency checklist and acceptance tests.
