# Game Design Document — Festival Guardians

## Vision
Create a joyful, culturally respectful, competition-ready 2D fantasy adventure-puzzle game where every festival feels mechanically and visually unique.

## Core Loop
1. Explore the festival village and talk to NPCs for hints and lore.
2. Collect festival items and optional Knowledge Cards.
3. Solve the realm's signature puzzle mechanic to restore the village and weaken the boss.
4. Defeat the Guardian boss via the awakened Shrine/Gong/Basin.
5. Claim the Artifact, unlock its Ability, advance the World Map, and collect rewards.
6. After all 5 realms are restored, unite every power inside **The Void Dimension**.

## Dynamic Restoration System
Every festival scene computes a `restoration` percentage (0–100) from collectibles, puzzles, and boss progress. That value drives sky gradient interpolation, ground warmth, darkness veil alpha, glowing house windows/rangoli/stars, and celebratory NPC animation states.

## Safe Controls & Fairness
- Coyote time (130ms) and jump buffering (140ms) make platforming forgiving and crisp.
- Gentle respawn if HP reaches 0 so players never hit a frustrating hard game-over loop.
- Every puzzle has an explicit visual clue and a guaranteed valid solution.
