# Today Liquid Glass ReactBits Design

Date: 2026-03-13

## Status

This document is the approved visual follow-up to the original `Copper Command Deck` pass.
It keeps the owner-first `Today` information model and copper accent language, but replaces the heavier command-deck treatment with a cleaner `Liquid Glass Copper` direction.

Use this document when the previous copper design and the current UI diverge from the approved feedback.

## Approved Direction

Recommended direction:

- `Liquid Glass Copper`
- `Apple-ish calm`, not dashboard-heavy
- `reactive on hover and focus`, not animated by default
- `copper as premium accent`, not the whole atmosphere
- `ReactBits-inspired glass controls`, not flashy showcase effects

This wave should feel:

- clean
- aesthetic
- coquettish / polished
- premium
- calm when idle

It should not feel:

- boxy
- flat
- utilitarian
- pulse-driven
- voice-first

## Explicit Rejections

The following are not part of the approved design:

- visible `voice` UI in the hero
- disabled voice/upload placeholders
- right-rail idle pulsing
- aggressive animated borders
- highly active ambient motion
- ReactBits spectacle components such as `splash-cursor`

## Core Principles

1. `Idle is almost static`
   The page should mostly sit still unless the owner interacts with it.

2. `Glass layers, not cards`
   Surfaces should feel like panes of smoked glass with depth, reflection, and inner light.

3. `Wake on hover`
   The right rail should become clearer, brighter, and more defined on hover or focus. It should not pulse.

4. `Copper is a precision accent`
   Copper should outline intent, focus, and premium detail. It should not wash the whole page.

5. `ReactBits as grammar, not spectacle`
   Use `glass-icons` as inspiration for small glass controls, chips, and hover depth. Do not import the visual language blindly.

## Visual System

Recommended palette behavior:

- keep the current graphite base
- preserve copper and champagne for edge-light and emphasis
- add cooler glass highlights so surfaces feel liquid instead of smoky only

Recommended material recipe per important surface:

- translucent graphite base
- inner white highlight
- bottom internal shadow
- blurred warm reflection
- faint edge-light on hover

## Today Composition

### Hero

The hero becomes a premium glass pane with:

- `Today`
- one short supporting sentence
- two primary actions only:
  - `Create task`
  - `Open chat`

Optional supporting content:

- a compact contextual chip row
- a subtle scene reflection layer

Do not show voice controls in this wave.

### Primary Lane

- `Daily note` should feel editorial and spacious
- `Focus` should be highly typographic and calm
- `Today tasks` should feel tactile and reactive, with live items rising in clarity instead of animation intensity

### Secondary Rail

The right rail should be visually softer in idle.

On hover or focus:

- increase clarity
- increase inner highlight
- tighten edge light
- slightly lift the glass

Do not use `pulse` or `ambient live animation` for the rail itself.

## Motion Rules

Use this rule:

`still by default, reactive on interaction`

Allowed motion:

- soft background drift in the hero only
- hover lift
- edge-light reveal
- short settle on active task cards

Disallowed motion:

- continuous pulsing on the secondary rail
- continuous waveform or voice animation
- peak cinematic motion on non-live surfaces

## ReactBits Strategy

Use ReactBits MCP as inspiration for:

- glass action pills
- layered hover depth
- icon chips with perspective and inner blur

Prefer adapting the `glass-icons` approach into local repo-owned classes and components.

Do not use:

- `splash-cursor`
- `pixel-card`
- anything that turns Today into a demo page

## Shell Chrome

The global shell should remain compatible with the page:

- sidebar selections should look like lit glass, not filled pills
- breadcrumb bar should feel like a thin glass strip
- workspace rail should look premium and restrained

## Acceptance Criteria

The redesign is successful when:

- the page reads as `liquid glass`, not standard cards
- the right rail wakes up on hover instead of pulsing
- there is no visible voice UI
- copper remains present but controlled
- the page feels richer without becoming noisy
