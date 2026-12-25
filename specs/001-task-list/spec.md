# Feature Specification: Jarvis Task List Controls

**Feature Branch**: `001-task-list`

**Created**: 2026-12-25

**Status**: Draft

**Input**: User description: "jarvis is an AI agentic ochestrator which will be the root agent for all the sub agent controller, this will give very user friendly ui which can contoll all the activies and it should have ability to expand it's responsibilities gradually. As the initial step it should have todo list which i can add manually for the moment and those to do items should be able to drag and set the priority order an it should be able to set a time for that task and in those tiles remaining time should be clearly visible, this feature should under a tab in the UI as there will be many features to add"

## Clarifications

### Session 2026-12-25

- Q: Which primary navigation layout should the task-list tab use? → A: Use a circular Jarvis widget with a thinking animation during processing; clicking it expands the interface in place to provide controls.
- Q: After you click the circular Jarvis widget, how should the task controls appear in the expanded view? → A: Expand into a full in-page task-control view while keeping Jarvis visible as a compact status control.
- Q: How should task tiles be arranged in the expanded task view? → A: Show one vertical list with the highest-priority task first.
- Q: When the task controls are expanded, how should a user return to the circular Jarvis view? → A: Clicking the compact Jarvis control toggles the task view closed or open.
- Q: In the initial task-list release, when should the Jarvis thinking animation appear? → A: During any task action or page loading.
- Q: When the Jarvis widget is collapsed and idle, what task information, if any, should it show? → A: Show the active-task count and indicate when any task is overdue.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Manage Tasks in the Expanded Jarvis View (Priority: P1)

As a Jarvis user, I want to open an in-place expanded control view from the circular
Jarvis widget and manage tasks there, so I can use task management without leaving the
main Jarvis view.

**Why this priority**: A dedicated, usable task list is the initial feature and its
primary user value.

**Independent Test**: Click the circular widget to expand the controls, create a task,
edit it, mark it complete, and remove it; verify each action is reflected in the list
and remains after collapsing and reopening the controls.

**Acceptance Scenarios**:

1. **Given** the circular Jarvis widget is visible, **When** the user clicks it,
   **Then** a full task-control view expands in the same page while the Jarvis widget
   remains visible as a compact status control.
2. **Given** the task page is loading or a task action is in progress, **When** the
   widget is displayed, **Then** it shows the Jarvis thinking animation until that
   operation finishes.
3. **Given** the expanded task list has no tasks, **When** the user adds a task with a
   title, **Then** the task appears in the list with an available action to set its due
   date and time.
4. **Given** a task exists, **When** the user edits its title or removes it,
   **Then** the list reflects the change and removed tasks are no longer active items.
5. **Given** an active task exists, **When** the user marks it complete,
   **Then** it is visibly distinguished from active tasks and is no longer included in
   the active priority order.
6. **Given** the user collapses and later reopens the control view, **When** the task
   list is shown, **Then** the previously saved tasks and their ordering are present.
7. **Given** the task controls are expanded, **When** the user clicks the compact
   Jarvis control, **Then** the task view collapses to the circular Jarvis view; clicking
   the circle again reopens the task controls.
8. **Given** the task view is collapsed and idle, **When** active or overdue tasks
   exist, **Then** the Jarvis widget shows the active-task count and an overdue
   indicator when at least one active task is overdue.

---

### User Story 2 - Set Task Priority by Reordering (Priority: P1)

As a Jarvis user, I want task tiles shown in a single vertical list from highest to
lowest priority and to drag them into my preferred order, so the list clearly reflects
what I intend to do first.

**Why this priority**: User-defined ordering is an explicit requirement and a core
distinction of this task list.

**Independent Test**: Expand the Jarvis controls, create at least three tasks, drag a
later task to the top, and verify the new order remains after collapsing and reopening
the controls.

**Acceptance Scenarios**:

1. **Given** the controls are expanded and at least two active tasks are listed,
   **When** the user drags one task before another, **Then** the displayed order
   updates to match the drop position.
2. **Given** multiple active tasks have different priority positions, **When** the
   expanded task view is shown, **Then** the tasks appear in one vertical list with the
   highest-priority task first.
3. **Given** the user has reordered active tasks, **When** the controls are collapsed
   and reopened,
   **Then** it shows the saved order.
4. **Given** the user cannot or does not use dragging, **When** they use the available
   non-drag interaction to change priority, **Then** the same ordering change is applied.

---

### User Story 3 - Track Time Remaining (Priority: P1)

As a Jarvis user, I want to set a due date and time and see the time remaining on the
task tile, so I can quickly understand which tasks are approaching or past due.

**Why this priority**: Visible remaining time and task scheduling are explicit parts
of the requested first release.

**Independent Test**: Set a task due shortly in the future and verify its tile shows a
countdown that decreases; set another task in the past and verify it is marked overdue.

**Acceptance Scenarios**:

1. **Given** a task has a future due date and time, **When** its tile is displayed,
   **Then** the tile clearly shows the due date/time and remaining time.
2. **Given** a task's due time passes while the task remains active, **When** its tile
   is displayed, **Then** it is clearly marked overdue and shows how long it is overdue.
3. **Given** a task has no due date and time, **When** its tile is displayed,
   **Then** it clearly indicates that no time has been set and does not show a misleading
   countdown.
4. **Given** a user changes a task's due date and time, **When** the task tile updates,
   **Then** the displayed remaining time corresponds to the new due time.

---

### Edge Cases

- The task list is empty in the expanded control view; show a clear empty state and an
  obvious way to add the first task.
- The user submits a title that is empty or only whitespace; do not create the task and
  explain what needs to be corrected.
- A task's due time passes while it remains active; switch its presentation to overdue
  without changing its priority or marking it complete.
- A task is completed after its due time; completed status takes precedence over its
  active overdue presentation.
- Two tasks have the same due time; retain their independently chosen priority order.
- A task has no due time; allow it in the list and clearly distinguish it from a task
  with a countdown.
- A due date/time is edited to a past time; display the task as overdue immediately.
- The user reorders a task to the first or last position; preserve the expected order
  without dropping or duplicating tasks.
- A due time is displayed across a daylight-saving transition; show the chosen local
  due date/time consistently and calculate remaining time from the actual instant.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The UI MUST present Jarvis through a circular widget as its primary
  interaction point. Clicking the widget MUST expand a full task-control view in the
  same page.
- **FR-002**: The circular widget MUST show the Jarvis thinking animation while the
  task page is loading or a task action is in progress, and MUST stop the animation
  when that operation finishes.
- **FR-003**: The expanded view MUST present task management as a full in-page task
  view, keep the Jarvis widget visible as a compact status control, and accommodate
  future Jarvis capabilities. Clicking the compact Jarvis control MUST collapse the
  view, and clicking the circular widget MUST reopen it.
- **FR-004**: Users MUST be able to manually create a task by providing a non-empty
  title.
- **FR-005**: Users MUST be able to edit a task's title and remove a task.
- **FR-006**: Users MUST be able to mark a task complete and distinguish completed
  tasks from active tasks.
- **FR-007**: Users MUST be able to set, change, or clear a task's due date and time.
- **FR-008**: Each task tile with a due date and time MUST clearly display that due
  date/time and the remaining time while it is in the future.
- **FR-009**: The displayed remaining time MUST update at least once per minute while
  the task is visible.
- **FR-010**: An active task whose due time has passed MUST be visibly marked overdue
  and show the elapsed overdue time.
- **FR-011**: A task without a due date and time MUST be clearly identified as
  unscheduled and MUST NOT display a countdown.
- **FR-012**: Active task tiles MUST appear in one vertical list ordered from highest
  to lowest priority, and users MUST be able to change that order by dragging tiles.
- **FR-013**: The UI MUST provide a non-dragging way to change task priority.
- **FR-014**: The task list MUST preserve task details, completion state, due date/time,
  and active-task order when the user leaves and returns to the feature.
- **FR-015**: The task list MUST communicate the empty state and provide a direct path
  to create a task.
- **FR-016**: The task-management feature MUST remain usable without requiring other
  future Jarvis capabilities to be available.
- **FR-017**: While collapsed and idle, the Jarvis widget MUST show the number of
  active tasks and visibly indicate whether any active task is overdue.

### Key Entities *(include if feature involves data)*

- **Task**: A manually managed item with a title, active or completed status, optional
  due date/time, and an ordering position among active tasks.
- **Jarvis widget**: The circular primary interaction point that shows a processing
  animation, displays active-task status while collapsed and idle, and toggles the
  control view when clicked.
- **Expanded control view**: The full in-page task-control view opened from the Jarvis
  widget, which remains visible in compact status form and leaves room for future
  controls.
- **Task priority order**: The user's chosen top-to-bottom ordering of active tasks,
  with the highest-priority task first in the vertical list.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a usability check, at least 9 out of 10 users can open the controls
  from the circular Jarvis widget and add a titled task without assistance in under
  one minute.
- **SC-002**: In a usability check, at least 9 out of 10 users can reorder three tasks
  and correctly identify the highest-priority task within one minute.
- **SC-003**: For every active task with a due date/time, users can identify from its
  tile whether it is upcoming or overdue without opening the task.
- **SC-004**: A future due time's displayed countdown changes within one minute of
  elapsed wall-clock time while the tile remains visible.
- **SC-005**: After collapsing and reopening the controls, 100% of saved tasks retain
  their title, status, due date/time, and active priority order.
- **SC-006**: Users can complete task creation, due-time assignment, and priority
  reordering within the expanded control view without navigating to another feature.
- **SC-007**: In a usability check, at least 9 out of 10 users can identify the active
  task count and whether any task is overdue from the collapsed Jarvis widget within
  five seconds.

## Assumptions

- The initial release is for one user's task list; shared lists, collaboration, and
  multiple-user permissions are outside this feature.
- Due dates and times are optional, so tasks can be prioritized before a schedule is
  known.
- Due dates and times are entered and displayed in the user's local time zone; remaining
  time is calculated against the current instant.
- The task list is retained across navigation and application restarts using the
  application's available persistence behavior; synchronization between devices is not
  part of this feature.
- The non-dragging priority control is provided to support users who cannot use drag and
  drop.
- The expanded control view is designed to accommodate future features, but
  orchestration controls, automatic task creation, reminders, and other future
  capabilities are outside this initial feature.
