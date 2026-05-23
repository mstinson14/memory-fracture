# Memory Fracture - Project Roadmap

This document outlines the high-level roadmap for developing "Memory Fracture". Since this is a long-term part-time project, we will use this roadmap as our compass. 

When we are ready to work, we will pick an item from this roadmap, break it down into 1-hour chunks, and generate a specific implementation plan for that chunk before writing any code.

## Phase 1: Pre-Production & Core Prototype
- [x] **Tech Stack Selection:** Decide on the game engine (e.g., Godot, Phaser, Unity) and language.
- [x] **Greybox Movement:** Implement basic player movement (run, jump with gravity).
- [x] **Advanced Movement:** Implement unlockable mechanics (double jump, dash, wall climb).
- [x] **Art Pipeline & Animation:** Establish an automated pipeline to ingest AI-generated sprite sheets, perfectly extract and repack frames, and map them to physics states.

## Phase 2: Environment & Physics Systems
- [x] **Level Architecture:** Setup tilemaps and basic level loading (Implemented robust Tiled JSON parser, automated background layers, dynamic map scaling, and automatic solid body generation from 'Items' layer).
- [x] **Physics Tuning:** Overhauled gravity (1200) and jump velocities (-600) to create tight, responsive, non-floaty movement.
- [ ] **Memory Modifiers:** Implement physics zones (e.g., heavy gravity for sad memories, floaty for childhood).
- [ ] **Glitch Platforms:** Build platforms that flicker, disappear, or collapse.

## Phase 3: The "Memory Fix" Mechanic
- [ ] **Memory Anchors:** Create interactable objects that represent the "broken memory".
- [ ] **State Transitions:** Implement the logic to swap a level from "Broken" to "Fixed" (visuals, physics, platform behavior).
- [ ] **Actionable Choices:** Build the system that allows players to make choices that affect the fix outcome.

## Phase 4: Enemy Systems (The Shadows)
- [ ] **Shadow AI Foundation:** Build simple AI for chasing and patrolling.
- [ ] **State Reactions:** Make enemies react to the "Memory Fix" (e.g., they weaken, disappear, or change behavior).
- [ ] **Chase Sequences:** Build tools for scripted chase events (triggers, collapsing environments).

## Phase 5: Progression & The Hub World
- [ ] **The Brain Hub:** Create the central safe zone that visually upgrades.
- [ ] **State Tracking:** Implement a save system that remembers which fragments are fixed and which are broken.
- [ ] **Unlock System:** Gate new levels based on the hub's reconstruction level.

## Phase 6: Narrative & Endings
- [ ] **Unfixable Memories:** Implement edge cases for memories that cannot be restored.
- [ ] **Dialogue/Lore Delivery:** Implement text, environmental storytelling, or cutscenes.
- [ ] **Ending Logic:** Calculate the final outcome based on player choices and fixed/broken states.

## Phase 7: Polish & Juice
- [ ] **Final Art Assets:** Swap out greybox art for polished assets.
- [ ] **Audio:** Implement ambient tracks and interaction sounds.
- [ ] **Game Feel:** Add screen shake, particle effects, and lighting transitions.
