# ADR 0014: Progressive, route-aware section reveals

## Context
The user reports Home sections missing after navigating away and returning, while refreshing restores them. An isolated built-server browser run reproduced a visible-position section at top 201px with computed opacity 0 after Projects → Home. The shared-layout Reveal effect ran only once and CSS hid every .reveal node by default; newly mounted route nodes never joined the original observer.

## Decision
Make base .reveal content visible. Reconnect observation on pathname changes; only actively observed sections below the viewport receive reveal-pending. Already visible/passed sections stay visible during scroll restoration. Clear pending state and disconnect observers during cleanup. Observe child-list mutations within main for streamed route sections without observing class changes. Use intersection threshold 0 so tall sections need not meet a proportional visibility threshold. Reduced motion skips observer setup and explicitly overrides pending opacity; unavailable observers and no JavaScript leave default content visible.

## Alternatives and consequences
Adding only a pathname dependency would repair typical navigation but leave no-JavaScript content hidden and miss late streamed nodes. Removing reveal motion entirely would work but discard the established effect unnecessarily. The progressive approach preserves offscreen entrance animation while making baseline content reliable. Reproduce link return and browser Back on desktop/mobile, inspect every Home section, test reduced-motion/no-observer/no-JavaScript and verify the concurrent opaque header change. No dependencies added. Existing hero/page entrance animations are unchanged.
