# Pin session header button

Adds a pin/unpin button to the right side of the DeepSeek Harness conversation header. It uses the same pin state and host operations as the native sidebar pin action.

Adds a "最近" (Recent) section above the Workspaces section in the sidebar: pinned sessions appear first in pin order, followed by recently updated non-archived sessions from the last seven days. It shows the first five rows by default and collapses the rest behind a native-style "展开其余 N 个会话" control; each click reveals five more recent sessions, and once all are shown the control offers "收起" to return to five. Clicking a row opens that session and highlights it as the current conversation. Recent rows mirror the native session row: 32px height, the leading status-dot slot, title spacing, the resting time and pin indicator, and a 24px hover action strip with 12px gaps. Normally a row shows its status dot, pin indicator and relative update time; hovering, focusing, or selecting it reveals archive, pin/unpin, and a More menu that opens the native session context menu (rename, fork, copy ID, archive, pin, and other registered session actions).

Each workspace also supports virtual session groups. A `+` icon in the workspace header's native hover action strip, between More and New session, creates a folder; folder actions add or remove sessions, rename, collapse, and delete the group (sessions are kept). A session belongs to at most one group, grouped sessions are hidden from the workspace's native flat list and shown inside the folder like native session rows, ordered by pinned then updated time. Drag a session onto a folder to move it in (including from another group and from Recent); drag a grouped session onto the workspace header or its native session list to move it out; drag folders to reorder them. Group state is stored by the host plugin under the DSH home directory.

Each folder row also has a new-session button. It creates or reuses a blank session in that folder's workspace, assigns it to the folder, expands the folder, and opens it, showing a native-style "新会话" row inside the group.

## Install

Install as a DSH bundle; no build step or runtime dependency is required. Either add the repository with `dsh plugin add https://github.com/MiakoVoid/dsh-pin-session-header`, or download a release tarball and install it as a local bundle. Restart DSH after installation.
