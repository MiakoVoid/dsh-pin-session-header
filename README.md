# Pin session header button

Adds a pin/unpin button to the right side of the DeepSeek Harness conversation header. It uses the same pin state and host operations as the native sidebar pin action.

Adds a "最近" (Recent) section above the Workspaces section in the sidebar: pinned sessions appear first in pin order, followed by up to five recently updated non-archived sessions from the last seven days. Clicking a row opens that session and highlights it as the current conversation. Recent rows mirror the native session row: 32px height, the leading status-dot slot, title spacing, the resting time and pin indicator, and a 24px hover action strip with 12px gaps. Normally a row shows its status dot, pin indicator and relative update time; hovering, focusing, or selecting it reveals archive, pin/unpin, and a More menu that opens the native session context menu (rename, fork, copy ID, archive, pin, and other registered session actions).

## Install

Install as a DSH bundle; no build step or runtime dependency is required. Either add the repository with `dsh plugin add https://github.com/MiakoVoid/dsh-pin-session-header`, or download a release tarball and install it as a local bundle. Restart DSH after installation.
