# Usability Validation Protocol

Run the same script with 10 participants who have not used the task controls before.
Use a clean browser profile, a 1280 x 800 desktop viewport for the first two checks,
and do not coach participants after reading the task prompt. Record completion and
elapsed time from prompt reveal to the final expected state.

1. **SC-001**: Ask each participant to open the circular Jarvis control and add a task
   titled “Prepare weekly plan.” Pass if at least 9 participants complete both actions
   unassisted within 60 seconds.
2. **SC-002**: Preload three tasks and ask each participant to move the last task to the
   top. Pass if at least 9 participants complete the move and correctly identify the
   new first task within 60 seconds.
3. **SC-007**: Preload two active tasks, one overdue. Collapse the task view and ask
   each participant to state the active count and whether a task is overdue. Pass if at
   least 9 answer both correctly within five seconds.

For the plan's one-second interaction target, use a production build with the app and
PostgreSQL running on the same development host and a warmed browser session. Measure
from user action to stable server-confirmed UI state for create, edit, completion,
delete, reorder, and widget open/close. Run each operation 20 times, record median and
p95; require median under one second for task operations and every widget toggle under
one second. Report all measurements; treat the p95 as diagnostic, not as a pass gate.
