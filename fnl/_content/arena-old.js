<script>
/* ФНЛ Fantasy · Арена — интерактив (демо, localStorage) */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  const LOGOS = { fnl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTQ4IiBoZWlnaHQ9IjM4IiB2aWV3Qm94PSIwIDAgMTQ4IDM4IiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cGF0aCBkPSJNMTIyLjQ1NSA0LjYwNjMzVjEzLjM3OTlDMTIyLjQ1NSAxOC4zNTc3IDEyMS45MTMgMTkuMDY2OCAxMjAuMDc3IDE5LjMwMzJWMjIuOTE4MkgxMjIuNDQxQzEyNy44MzYgMjIuOTE4MiAxMzIuMDM1IDIwLjM3MzggMTMyLjAzNSAxNC42MDM1VjguMjQ5MjRIMTM3LjE2NlYyMi45MTgySDE0Ny4wMzhWNC41OTI0MUgxMjIuNDU1VjQuNjA2MzNaIiBmaWxsPSIjMDVDRTdDIi8+CjxwYXRoIGQ9Ik03NS41MDAzIDQuNjA1ODhINzEuNTA5N1YyLjc4NDQySDYxLjYzNzdWNC42MDU4OEg1Ny42NDcyQzUyLjI1MjQgNC42MDU4OCA0OC4wNTMyIDcuMTUwMzQgNDguMDUzMiAxMi45MjA2VjE0LjYxNjlDNDguMDUzMiAyMC4zODcyIDUyLjI2NjMgMjIuOTMxNyA1Ny42NDcyIDIyLjkzMTdINjEuNjM3N1YyNC43NTMySDcxLjUwOTdWMjIuOTMxN0g3NS41MDAzQzgwLjg5NTEgMjIuOTMxNyA4NS4wOTQzIDIwLjM4NzIgODUuMDk0MyAxNC42MTY5VjEyLjkyMDZDODUuMDk0MyA3LjE1MDM0IDgwLjg4MTIgNC42MDU4OCA3NS41MDAzIDQuNjA1ODhaTTU3LjkyNTIgOC4yNjI3Mkg2MS42Mzc3VjE5LjI3NDlINTcuOTI1MlY4LjI2MjcyWk03NS4yMjIyIDE5LjI3NDlINzEuNTA5N1Y4LjI2MjcySDc1LjIyMjJWMTkuMjc0OVoiIGZpbGw9IiMwNUNFN0MiLz4KPHBhdGggZD0iTTEwNS41NjEgNC42MDYxNFYxMS45MzM3SDk4Ljk1NjdWNC42MDYxNEg4OS4wODQ3VjIyLjkzMkg5OC45NTY3VjE1LjU5MDVIMTA1LjU2MVYyMi45MzJIMTE1LjQ0N1Y0LjYwNjE0SDEwNS41NjFaIiBmaWxsPSIjMDVDRTdDIi8+CjxwYXRoIGQ9Ik01NC40NzA0IDI3Ljk0MTFWMjkuNjk3N0g1MS4yMTQyVjMwLjc2ODhINTQuMDg0OFYzMS43NTQySDUxLjIxNDJWMzMuOTM5M0g0OS4wNzE5VjI3Ljk0MTFINTQuNDcwNFpNNjIuNDgzNyAzMy45MzkzSDYwLjA4NDRMNTkuNTk2IDMyLjgyNTRINTYuOTczOUw1Ni40ODU0IDMzLjkzOTNINTQuMDg2MUw1Ni44NzExIDI3Ljk0MTFINTkuNjk4OEw2Mi40ODM3IDMzLjkzOTNaTTU4LjI0MjEgMjkuOTU0OEw1Ny40MTA5IDMxLjgzOTlINTkuMTU5TDU4LjMyNzggMjkuOTU0OEg1OC4yNDIxWk02NS4xODcgMzMuOTM5M0g2My4xMzA0VjI3Ljk0MTFINjYuNTU4TDY4LjI3MTggMzEuOTI1Nkg2OC4zNTc1VjI3Ljk0MTFINzAuNDE0VjMzLjkzOTNINjYuOTg2NUw2NS4yNzI3IDI5Ljk1NDhINjUuMTg3VjMzLjkzOTNaTTcxLjE0MjQgMjcuOTQxMUg3OC4wODMzVjI5LjY5NzdINzUuNjg0VjMzLjkzOTNINzMuNTQxN1YyOS42OTc3SDcxLjE0MjRWMjcuOTQxMVpNODUuNzEzNyAzMy45MzkzSDgzLjMxNDRMODIuODI1OSAzMi44MjU0SDgwLjIwMzhMNzkuNzE1NCAzMy45MzkzSDc3LjMxNjFMODAuMTAxIDI3Ljk0MTFIODIuOTI4OEw4NS43MTM3IDMzLjkzOTNaTTgxLjQ3MiAyOS45NTQ4TDgwLjY0MDggMzEuODM5OUg4Mi4zODg5TDgxLjU1NzcgMjkuOTU0OEg4MS40NzJaTTg5LjE0NDkgMzQuMTEwN0M4OC41MjIzIDM0LjExMDcgODcuOTQyNCAzNC4wNTA3IDg3LjQwNTQgMzMuOTMwOEM4Ni44Njg1IDMzLjgwNTEgODYuNDYyOSAzMy42NjUxIDg2LjE4ODYgMzMuNTEwOVYzMS41ODI5Qzg2LjUyNTcgMzEuNzY1NyA4Ni45Njg0IDMxLjkzNDIgODcuNTE2OCAzMi4wODg0Qzg4LjA3MSAzMi4yMzcgODguNjE5NCAzMi4zMTEyIDg5LjE2MjEgMzIuMzExMkM4OS4zNzkyIDMyLjMxMTIgODkuNTM2MyAzMi4yNzk4IDg5LjYzMzQgMzIuMjE3Qzg5LjczNjIgMzIuMTU0MSA4OS43ODc2IDMyLjA3MTMgODkuNzg3NiAzMS45Njg1Qzg5Ljc4NzYgMzEuODA4NSA4OS42NzkxIDMxLjY5MTQgODkuNDYyIDMxLjYxNzFDODkuMjUwNiAzMS41NDI5IDg4LjkwNSAzMS40NjU4IDg4LjQyNTEgMzEuMzg1OEM4Ny44ODgyIDMxLjMwMDEgODcuNDQ1NCAzMS4yMDU4IDg3LjA5NyAzMS4xMDNDODYuNzQ4NSAzMS4wMDAyIDg2LjQ0NTcgMzAuODM0NSA4Ni4xODg2IDMwLjYwNkM4NS45MzE2IDMwLjM3MTggODUuODAzIDMwLjA1NDcgODUuODAzIDI5LjY1NDhDODUuODAzIDI5LjI5NDkgODUuOTA4NyAyOC45NzUgODYuMTIwMSAyOC42OTUxQzg2LjMzMTUgMjguNDA5NSA4Ni42NjI4IDI4LjE4MzggODcuMTE0MSAyOC4wMTgyQzg3LjU3MTEgMjcuODUyNSA4OC4xNDgxIDI3Ljc2OTcgODguODQ1IDI3Ljc2OTdDODkuNDg0OCAyNy43Njk3IDkwLjA3MDQgMjcuODM1NCA5MC42MDE3IDI3Ljk2NjhDOTEuMTM4NyAyOC4wOTgxIDkxLjUzODUgMjguMjQ2NyA5MS44MDEzIDI4LjQxMjNWMzAuNDI2MUM5MS40OTg2IDMwLjIwOSA5MS4wNjE1IDMwLjAxMTkgOTAuNDkwMyAyOS44MzQ4Qzg5LjkxOSAyOS42NTc3IDg5LjMxMzUgMjkuNTY5MiA4OC42NzM2IDI5LjU2OTJDODguNDM5NCAyOS41NjkyIDg4LjI3MzggMjkuNjAwNiA4OC4xNzY2IDI5LjY2MzRDODguMDc5NSAyOS43MjA1IDg4LjAzMSAyOS44MDYyIDg4LjAzMSAyOS45MjA1Qzg4LjAzMSAzMC4wNjMzIDg4LjEzMDkgMzAuMTY5IDg4LjMzMDkgMzAuMjM3NUM4OC41MzY1IDMwLjMwNjEgODguODYyMiAzMC4zNzQ2IDg5LjMwNzggMzAuNDQzMkM4OS44NTA1IDMwLjUyODkgOTAuMzAxOCAzMC42MjYgOTAuNjYxNyAzMC43MzQ1QzkxLjAyNzMgMzAuODM3NCA5MS4zNDQzIDMxLjAxNDUgOTEuNjEyOCAzMS4yNjU4QzkxLjg4MTMgMzEuNTE3MiA5Mi4wMTU1IDMxLjg2NTYgOTIuMDE1NSAzMi4zMTEyQzkyLjAxNTUgMzIuODQyNSA5MS43Nzg1IDMzLjI3NjcgOTEuMzA0MyAzMy42MTM3QzkwLjgzNTkgMzMuOTQ1IDkwLjExNjEgMzQuMTEwNyA4OS4xNDQ5IDM0LjExMDdaTTk3LjQxNzcgMzMuOTM5M0g5NS4yNzU0VjMyLjY5NjhMOTIuMTkwNiAyNy45NDExSDk0LjU3MjhMOTYuMzAzNyAzMC42NDAzSDk2LjM4OTRMOTguMTIwMyAyNy45NDExSDEwMC41MDNMOTcuNDE3NyAzMi42OTY4VjMzLjkzOTNaTTEwOS4xMTIgMzMuOTM5M0gxMDMuMTEzVjI3Ljk0MTFIMTA1LjI1NlYzMi4xODI3SDEwOS4xMTJWMzMuOTM5M1pNMTExLjk4NCAzMS40NTQzVjMyLjM1NDFIMTE1LjQxMVYzMy45MzkzSDEwOS44NDFWMjcuOTQxMUgxMTUuMjRWMjkuNTI2M0gxMTEuOTg0VjMwLjQ2ODlIMTE0Ljg5N1YzMS40NTQzSDExMS45ODRaTTEyNC4wMjMgMzMuOTM5M0gxMjEuNjI0TDEyMS4xMzUgMzIuODI1NEgxMTguNTEzTDExOC4wMjUgMzMuOTM5M0gxMTUuNjI1TDExOC40MSAyNy45NDExSDEyMS4yMzhMMTI0LjAyMyAzMy45MzkzWk0xMTkuNzgxIDI5Ljk1NDhMMTE4Ljk1IDMxLjgzOTlIMTIwLjY5OEwxMTkuODY3IDI5Ljk1NDhIMTE5Ljc4MVpNMTI4LjYzMiAyOS4zOTc4QzEyNy44MzIgMjkuMzk3OCAxMjcuMjM1IDI5LjU0MDYgMTI2Ljg0MSAyOS44MjYyQzEyNi40NTMgMzAuMTExOSAxMjYuMjU5IDMwLjQ4MzIgMTI2LjI1OSAzMC45NDAyQzEyNi4yNTkgMzEuMzk3MiAxMjYuNDUgMzEuNzY4NSAxMjYuODMzIDMyLjA1NDJDMTI3LjIxNiAzMi4zMzk4IDEyNy43OTUgMzIuNDgyNiAxMjguNTcyIDMyLjQ4MjZDMTI4Ljk3MiAzMi40ODI2IDEyOS4zMjkgMzIuNDU0IDEyOS42NDMgMzIuMzk2OUMxMjkuOTU4IDMyLjMzNDEgMTMwLjE4OSAzMi4yNjI3IDEzMC4zMzcgMzIuMTgyN1YzMS44OTk5SDEyOC4wMTVWMzAuNjU3NEgxMzEuNjE0VjMzLjMzOTVDMTMxLjM0IDMzLjUzMzcgMTMwLjkwNiAzMy43MTA4IDEzMC4zMTIgMzMuODcwOEMxMjkuNzIzIDM0LjAzMDcgMTI5LjA1OCAzNC4xMTA3IDEyOC4zMTUgMzQuMTEwN0MxMjcuMzkgMzQuMTEwNyAxMjYuNjA0IDMzLjk3MzYgMTI1Ljk1OSAzMy42OTk0QzEyNS4zMTkgMzMuNDE5NSAxMjQuODM2IDMzLjAzOTYgMTI0LjUxMSAzMi41NTk3QzEyNC4xOTEgMzIuMDc5OSAxMjQuMDMxIDMxLjU0IDEyNC4wMzEgMzAuOTQwMkMxMjQuMDMxIDMwLjM0MDQgMTI0LjE5NCAyOS44MDA1IDEyNC41MTkgMjkuMzIwN0MxMjQuODQ1IDI4Ljg0MDggMTI1LjMzNiAyOC40NjM4IDEyNS45OTMgMjguMTg5NkMxMjYuNjUgMjcuOTA5NiAxMjcuNDU4IDI3Ljc2OTcgMTI4LjQxOCAyNy43Njk3QzEyOS4wODYgMjcuNzY5NyAxMjkuNzA5IDI3LjgyOTcgMTMwLjI4NiAyNy45NDk2QzEzMC44NjMgMjguMDY5NiAxMzEuMzIgMjguMjA2NyAxMzEuNjU3IDI4LjM2MDlWMzAuMDQwNEMxMzEuMzQzIDI5Ljg3NDggMTMwLjkxNCAyOS43MjYzIDEzMC4zNzIgMjkuNTk0OUMxMjkuODI5IDI5LjQ2MzUgMTI5LjI0OSAyOS4zOTc4IDEyOC42MzIgMjkuMzk3OFpNMTM2LjI4MiAzNC4xMTA3QzEzNS4wNzEgMzQuMTEwNyAxMzQuMTgzIDMzLjg3MDggMTMzLjYxNyAzMy4zOTA5QzEzMy4wNTIgMzIuOTExMSAxMzIuNzY5IDMyLjIwODQgMTMyLjc2OSAzMS4yODI5VjI3Ljk0MTFIMTM0LjkxMVYzMS4xMTE2QzEzNC45MTEgMzEuNTIyOSAxMzUuMDIzIDMxLjgzNDIgMTM1LjI0NSAzMi4wNDU2QzEzNS40NjggMzIuMjUxMiAxMzUuODE0IDMyLjM1NDEgMTM2LjI4MiAzMi4zNTQxQzEzNi43NTEgMzIuMzU0MSAxMzcuMDk2IDMyLjI1MTIgMTM3LjMxOSAzMi4wNDU2QzEzNy41NDIgMzEuODM0MiAxMzcuNjUzIDMxLjUyMjkgMTM3LjY1MyAzMS4xMTE2VjI3Ljk0MTFIMTM5Ljc5NlYzMS4yODI5QzEzOS43OTYgMzIuMjA4NCAxMzkuNTEzIDMyLjkxMTEgMTM4Ljk0NyAzMy4zOTA5QzEzOC4zODIgMzMuODcwOCAxMzcuNDkzIDM0LjExMDcgMTM2LjI4MiAzNC4xMTA3Wk0xNDMuMTggMzEuNDU0M1YzMi4zNTQxSDE0Ni42MDhWMzMuOTM5M0gxNDEuMDM4VjI3Ljk0MTFIMTQ2LjQzNlYyOS41MjYzSDE0My4xOFYzMC40Njg5SDE0Ni4wOTNWMzEuNDU0M0gxNDMuMThaIiBmaWxsPSIjMDVDRTdDIi8+CjxwYXRoIGQ9Ik0zOC45ODYxIDE0Ljg1NzFMMzIuODIzOCAzMy44MTU4TDIxLjk3MDQgMzYuMTE5N0wyMS44MTc4IDM1Ljk2NzFMMTMuNDkwNCAzNy43Mjk3TDEzLjMzNzcgMzcuOTUxOEwwIDIzLjE0MjlMNi4xNjIyOSA0LjE4NDE2TDI1LjY2MjMgMC4wMzQzMDE4TDM5IDE0Ljg0MzJMMzguOTg2MSAxNC44NTcxWiIgZmlsbD0iIzA1Q0U3QyIvPgo8cGF0aCBkPSJNMjYuMDIzMiA5LjUyNzQ4QzI2LjAyMzIgNy42MjYwNSAyNC40ODI2IDYuMDg1NTEgMjIuNTgxMSA2LjA4NTUxQzIwLjY3OTcgNi4wODU1MSAxOS4xMzkyIDcuNjI2MDUgMTkuMTM5MiA5LjUyNzQ4QzE5LjEzOTIgMTEuNDI4OSAyMC42Nzk3IDEyLjk2OTUgMjIuNTgxMSAxMi45Njk1QzI0LjQ4MjYgMTIuOTY5NSAyNi4wMjMyIDExLjQyODkgMjYuMDIzMiA5LjUyNzQ4WiIgZmlsbD0iIzI3MjcyNyIvPgo8cGF0aCBkPSJNMzIuMzkzOCAyNC40NzUyQzMyLjM1MjIgMjQuMzUwMyAzMi4yOTY2IDI0LjIzOTMgMzIuMjI3MyAyNC4xMjgzQzMxLjk0OTcgMjQuMDE3MiAzMS42NzIxIDIzLjkwNjIgMzEuNDA4NCAyMy44NjQ2QzMwLjY0NTEgMjQuMjExNSAyOS44OTU2IDI0LjcxMTIgMjkuMTA0NSAyNS4zNjM1QzI3LjE4OTIgMjUuMzc3NCAyNC4zNTc5IDI0Ljg1IDIyLjM1OTMgMjQuNTg2M0MyMS40NDMzIDIzLjkwNjIgMjAuMzYwNyAyMy4xMjkgMTkuMzYxNCAyMi40MzVDMTkuMjM2NSAyMi4xNDM2IDE5LjEyNTUgMjEuODY2IDE4Ljk4NjcgMjEuNTg4NEMxNy41NDMzIDE5Ljc3MDIgMTUuOTA1NSAxOC43ODQ4IDE0LjMzNzIgMTguMzU0NkMxNC41NDU0IDE3LjAzNjEgMTUuMjk0OSAxNi44OTczIDE1Ljc1MjkgMTYuNTUwM0MxNi4zNzc0IDE2LjA2NDYgMTUuOTE5NCAxNS42NjIgMTUuNjQxOCAxNS4zNDI4TDE1LjcxMTMgMTQuODcwOUMxNS43MTEzIDE0Ljg3MDkgMTUuNjAwMiAxNC43MzIyIDE1LjUwMzEgMTQuNjQ4OUwxNS41MzA4IDE0LjQyNjhDMTUuNDc1MyAxNC4zNDM1IDE1LjM3ODIgMTQuMjE4NyAxNS4yNTMyIDE0LjA2NkMxNS4yNTMyIDE0LjA2NiAxNS40MTk4IDEzLjg0MzkgMTUuNDg5MiAxMy43NDY4QzE1LjU1ODYgMTMuNjQ5NiAxNS42NDE4IDEzLjQyNzYgMTUuNDE5OCAxMy4zMzA0QzE1LjE5NzcgMTMuMjMzMiAxNC42ODQyIDEzLjAyNTEgMTQuMTcwNiAxMi44NTg1TDE0LjIyNjIgMTIuNDgzOEMxMy45MDcgMTIuMjQ3OCAxMy4zNjU2IDExLjkwMDggMTIuODUyMSAxMS42NjQ5TDEyLjk0OTMgMTAuOTcwOUMxMC4yMjkgMTEuNzc1OSA4LjkxMDUxIDEyLjM1ODkgOC42MzI5MyAxNC40MTNDOC41MDgwMSAxNS4zOTg0IDkuMTA0ODQgMTYuMTYxNyA5LjcwMTY0IDE2LjcxNjlDMTAuMTg3NCAxNy4xODg4IDEwLjYwMzcgMTcuNTYzNSAxMC42MTc2IDE4LjI4NTJDMTAuMzgxNyAxOC4zNDA3IDEwLjE0NTcgMTguNDEwMSA5LjkzNzU2IDE4LjQ5MzRMMTAuMzQgMTkuNzU2NEMxMC4wNzYzIDIwLjQ5MiA5LjcyOTM3IDIwLjg4MDYgOS41MDczMSAyMi41MzIyQzkuMDIxNTUgMjYuMTY4NSAxMy43OTU5IDI5LjIzNTggMTQuNDc2IDMyLjYzNjFDMTMuODkzMSAzNC40MTI2IDEzLjUwNDQgMzUuOTk0OCAxMy4yOTYzIDM3Ljk2NTdMMjEuOTE1MiAzNi4xMzM2QzIxLjg1OTYgMzIuOTU1MyAyMS41NDA1IDMwLjAyNjkgMjAuOTE1OSAyNy4zNDgyQzIxLjYwOTkgMjcuNTQyNSAyMi4zMTc2IDI3LjcwOSAyMy4wMjU1IDI3Ljg0NzhDMjUuODI5IDI3Ljg0NzggMzAuNTYxNyAyNy40ODcgMzIuMTk5NSAyNy4yMDk0QzMyLjU3NDIgMjYuNDg3NyAzMi45NjI5IDI1LjU1NzggMzMuMDYgMjQuOTA1NUMzMi44MzggMjQuNzM4OSAzMi42MTU5IDI0LjYxNCAzMi4zNTIyIDI0LjQ4OTFMMzIuMzkzOCAyNC40NzUyWiIgZmlsbD0iIzI3MjcyNyIvPgo8L3N2Zz4K', pari: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzgzIiBoZWlnaHQ9IjE3MCIgdmlld0JveD0iMCAwIDM4MyAxNzAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGQ9Ik03NC4wMjAzIDAuMzAwNzgxTDAuNTcwMzEyIDQyLjcxMDhWMTI3LjUzMUw3NC4wMjAzIDE2OS45NDFMMTQ3LjQ3IDEyNy41MzFWNDIuNzEwOEw3NC4wMjAzIDAuMzAwNzgxWiIgZmlsbD0iIzAwQzdCMSIvPgo8cGF0aCBkPSJNNzQuMDIwNCAzLjI4OTA2TDMuMTUwMzkgNDQuMTk5MVYxMjYuMDI5TDc0LjAyMDQgMTY2Ljk0OUwxNDQuODggMTI2LjAyOVY0NC4xOTkxTDc0LjAyMDQgMy4yODkwNloiIGZpbGw9ImJsYWNrIi8+CjxwYXRoIGQ9Ik03NC4wMjA3IDE1NC45OTJMMTM0LjUzMSAxMjAuMDUyTDExNS42ODEgMTA5LjE3Mkw3NC4wMjA3IDEzMy4yMzJMMzIuMzUwNyAxMDkuMTcyTDEzLjUxMDcgMTIwLjA1Mkw3NC4wMjA3IDE1NC45OTJaIiBmaWxsPSIjMDBDN0IxIi8+CjxwYXRoIGQ9Ik0xMy41MTA3IDUwLjE4TDMyLjM1MDcgNjEuMDZMNzQuMDIwNyAzNy4wMUwxMTUuNjgxIDYxLjA2TDEzNC41MzEgNTAuMThMNzQuMDIwNyAxNS4yNUwxMy41MTA3IDUwLjE4WiIgZmlsbD0iIzAwQzdCMSIvPgo8cGF0aCBkPSJNODUuMjMwNiA2My40NjA5VjEwNi43ODFINjIuODAwNlY3OS40NDA5SDUzLjg5MDZWNzMuOTEwOUM2MS4yNjA2IDcxLjc2MDkgNjcuNDEwNiA2Ny40NjA5IDcxLjcxMDYgNjMuNDYwOUg4NS4yMzA2WiIgZmlsbD0id2hpdGUiLz4KPHBhdGggZD0iTTM3Ni40NzkgODAuNTExN0MzNzMuODY5IDgwLjUxMTcgMzcxLjU0OSA4Mi4yMDE3IDM3MC43MzkgODQuNjgxN0wzNTcuMzE5IDEyNi4wMjJIMzY5Ljk5OUwzODIuMjA5IDg4LjQxMTdDMzgzLjQ3OSA4NC41MTE3IDM4MC41NzkgODAuNTExNyAzNzYuNDY5IDgwLjUxMTdIMzc2LjQ3OVoiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik0yODguNzIgODEuNDMxOUMyOTMuNzcgODEuNDMxOSAyOTcuMzQgODYuMzUxOSAyOTUuNzggOTEuMTYxOUwyODQuNDYgMTI2LjAzMkgyNzEuNzhMMjc5LjcxIDEwMS42MTJMMjQzLjU5IDEyNS45OTJDMjQxLjIzIDEyNy41OTIgMjM4LjA1IDEyNy4xNDIgMjM2LjIxIDEyNC45NTJDMjM0LjA5IDEyMi40MjIgMjM0LjYzIDExOC42MDIgMjM3LjM2IDExNi43NTJMMjczLjE1IDkyLjU4MTlIMjQ1LjM1TDI0OC45NyA4MS40MjE5SDI4OC43MlY4MS40MzE5WiIgZmlsbD0iIzAwQzdCMSIvPgo8cGF0aCBkPSJNMTkxLjE1IDgxLjQzMzZMMTc2LjY4IDEyNi4wMzRIMTg5LjM2TDIwMC4yMiA5Mi41OTM2SDIyNi4xM0wyMDguNDggMTA0LjUwNEMyMDUuOTIgMTA2LjIzNCAyMDUuMDcgMTA5LjcyNCAyMDYuNzcgMTEyLjI4NEMyMDguNSAxMTQuOTE0IDIxMiAxMTUuNTY0IDIxNC41NSAxMTMuODU0TDIzNi41NCA5OS4wMTM2QzI0NC4zOSA5My43MTM2IDI0MC42NCA4MS40MzM2IDIzMS4xNyA4MS40NDM2SDE5MS4xNVY4MS40MzM2WiIgZmlsbD0id2hpdGUiLz4KPHBhdGggZD0iTTMxMC43OSA4MS40NDM2TDI5Ni4zMSAxMjYuMDI0SDMwOC45OUwzMTkuODUgOTIuNTgzNkgzNDUuNzZMMzIyLjgzIDEwOC4wNjRMMzM3LjAyIDEyNC45OTRDMzM4Ljg1IDEyNy4xODQgMzQyLjAzIDEyNy42MjQgMzQ0LjQgMTI2LjAzNEMzNDcuMTQgMTI0LjE4NCAzNDcuNjggMTIwLjM3NCAzNDUuNTUgMTE3LjgyNEwzMzkuMzIgMTEwLjM4NEwzNTYuMTggOTkuMDAzNkMzNjQuMDMgOTMuNzAzNiAzNjAuMjggODEuNDIzNiAzNTAuODEgODEuNDMzNkgzMTAuNzlWODEuNDQzNloiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik0yNjQuMTUgNDQuMTk5MkgyNDYuODJMMjM5LjYgNjYuNDA5MkgyNDUuOTJMMjUxLjMzIDQ5Ljc1OTJIMjY0LjE0QzI2NS42NyA0OS43NTkyIDI2Ni45MiA0OC41MTkyIDI2Ni45MiA0Ni45NzkyQzI2Ni45MiA0NS40MzkyIDI2NS42OCA0NC4xOTkyIDI2NC4xNCA0NC4xOTkySDI2NC4xNVoiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik0yMzYuODkgNDMuNzVDMjM2LjI1IDQzLjc1IDIzNS42NSA0My45NSAyMzUuMTYgNDQuM0wyMjAuNDQgNTUuNTFMMjE4LjEyIDU4LjM4TDIyMi43MiA0NC4yMUgyMTYuNEwyMTAuMzEgNjIuOTZDMjA5LjY4IDY0LjkgMjExLjEzIDY2LjkgMjEzLjE3IDY2LjlDMjEzLjgyIDY2LjkgMjE0LjQ0IDY2LjY5IDIxNC45NCA2Ni4zMkwyMzEuNDYgNTMuNzVMMjI3LjM0IDY2LjQySDIzMy42NkwyMzkuNzUgNDcuNjlDMjQwLjM4IDQ1Ljc1IDIzOC45MyA0My43NSAyMzYuODkgNDMuNzVaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMjg2LjUyIDY2LjQxTDI4Mi40NiA0Ni4xNUMyODIuMzEgNDUuMzQgMjgxLjk4IDQ0LjczIDI4MS40NSA0NC4zNEMyODAuOTMgNDMuOTQgMjgwLjIyIDQzLjc1IDI3OS4zMiA0My43NUMyNzguNDIgNDMuNzUgMjc3LjY3IDQzLjkgMjc3LjA2IDQ0LjJDMjc2LjQ1IDQ0LjUgMjc1Ljg1IDQ1IDI3NS4yNiA0NS43MUwyNTYuNjUgNjYuNDJIMjYzLjkxTDI2Ny44MiA2Mi4wN0gyNzkuNDhMMjgwLjM1IDY2LjQySDI4Ni41MlY2Ni40MVpNMjcxLjg5IDU3LjU0TDI3Ny4zNiA1MS40NUwyNzguNTggNTcuNTRIMjcxLjg5WiIgZmlsbD0id2hpdGUiLz4KPHBhdGggZD0iTTIwMi40OCA0Ni4xNUMyMDIuMzMgNDUuMzQgMjAyIDQ0LjczIDIwMS40NyA0NC4zNEMyMDAuOTUgNDMuOTQgMjAwLjI0IDQzLjc1IDE5OS4zNCA0My43NUMxOTguNDQgNDMuNzUgMTk3LjY5IDQzLjkgMTk3LjA4IDQ0LjJDMTk2LjQ3IDQ0LjUgMTk1Ljg3IDQ1IDE5NS4yOCA0NS43MUwxNzYuNjcgNjYuNDJIMTgzLjkzTDE5Ny4zNyA1MS40NkwyMDAuMzcgNjYuNDJIMjA2LjU0TDIwMi40OCA0Ni4xNlY0Ni4xNVoiIGZpbGw9IndoaXRlIi8+Cjwvc3ZnPgo=' };

  const LS = {
    user: 'fnl.arena.user.v1',
    members: 'fnl.arena.memberships.v1',
    leagues: 'fnl.arena.leagues.v1',
  };
  const storage = {
    get(key, def) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : def;
      } catch (e) { return def; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
    },
  };

  /* ---------- утилиты ---------- */
  const hashString = (text) => {
    let hash = 2166136261;
    const s = String(text);
    for (let i = 0; i < s.length; i += 1) {
      hash ^= s.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  };
  const mulberry32 = (seed) => () => {
    let t = (seed += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const shuffle = (arr, rng) => {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const pad = (n) => String(n).padStart(2, '0');
  const formatDate = (d) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
  const formatTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const formatDateTime = (d) => `${formatDate(d)} ${formatTime(d)}`;
  const formatDateRange = (a, b) => {
    if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() !== b.getDate()) {
      return `${a.getDate()}–${b.getDate()} ${MONTHS[a.getMonth()]} ${a.getFullYear()}`;
    }
    return `${formatDate(a)} — ${formatDate(b)}`;
  };
  const plural = (n, forms) => {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (last === 1) return forms[0];
    if (last >= 2 && last <= 4) return forms[1];
    return forms[2];
  };
  const participantsWord = (n) => plural(n, ['участник', 'участника', 'участников']);
  const tournamentsWord = (n) => plural(n, ['турнир', 'турнира', 'турниров']);
  const leagueWord = (n) => plural(n, ['лига', 'лиги', 'лиг']);
  const formatPoints = (n) => {
    const v = Number(n);
    if (!Number.isFinite(v)) return '0';
    const r = Math.round(v * 10) / 10;
    return Number.isInteger(r) ? String(r) : r.toFixed(1);
  };

  const initials = (name) => {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };
  const toneOf = (name) => `t-${1 + (hashString(`tone:${name}`) % 5)}`;
  const avatarMarkup = (name, size = 'sm', extra = '') => (
    `<span class="avatar ${size} ${toneOf(name)} ${extra}" aria-hidden="true">${esc(initials(name))}</span>`
  );

  /* ---------- иконки ---------- */
  const ICON_PATHS = {
    grid: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
    duel: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-3.2 3-5.2 6-5.2s6 2 6 5.2M10 20c0-3.2 3-5.2 6-5.2s6 2 6 5.2"/>',
    crown: '<path d="M4 19h16l1-11-5 4-4-7-4 7-5-4 1 11z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3.5-6 7-6s7 2 7 6"/><path d="M16 4a3.5 3.5 0 010 7M18 14c2 1 4 3 4 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    minus: '<path d="M5 12h14"/>',
    equals: '<path d="M5 9h14M5 15h14"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',
    arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/>',
  };
  const icon = (name) => (
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ''}</svg>`
  );

  /* ---------- данные ФНЛ ---------- */
  const NAME_POOL = [
    'Fc Enisey', 'yonger', 'SpacePotatoe', 'Компрессор голов', 'Карим Mirakzz', 'за спартака гогниева',
    'Легенды ЛЛМ', 'ФНЛовские Мирама', 'Урожай', 'Ну попробую затащ', 'Fira', 'Зависимость',
    'Simply The Best', 'Вне игры', 'Baitlec', 'Торпедо Москва', 'СКА-Хабаровск', 'Арсенал', 'Уфа',
    'Спартак Кострома', 'Челябинск', 'КАМАЗ', 'Нефтехимик', 'Ротор', 'Шинник', 'Енисей', 'Балтика',
    'Черноморец', 'Алания', 'Родина',
  ];
  const EXTRA_NAMES = ['Алексей', 'Дмитрий', 'Мария', 'Иван', 'Сергей', 'Анна', 'Павел', 'Ольга', 'Кирилл', 'Наталья', 'Артём', 'Юлия', 'Роман', 'Екатерина', 'Никита', 'Татьяна', 'Максим', 'Софья', 'Андрей', 'Елена'];
  const nameAt = (i) => {
    if (i < NAME_POOL.length) return NAME_POOL[i];
    const j = i - NAME_POOL.length;
    return `${EXTRA_NAMES[j % EXTRA_NAMES.length]} ${Math.floor(j / EXTRA_NAMES.length) + 1}`;
  };
  const makeNamePool = () => Array.from({ length: 220 }, (_, i) => nameAt(i));

  const PLAYER_POOL = [
    { name: 'Селихов А.', pos: 'GK' }, { name: 'Митров Т.', pos: 'GK' },
    { name: 'Гудков Я.', pos: 'DEF' }, { name: 'Магаль Р.', pos: 'DEF' }, { name: 'Коротков А.', pos: 'DEF' },
    { name: 'Бамматгереев', pos: 'DEF' }, { name: 'Котляров', pos: 'DEF' },
    { name: 'Гаджимурадов Р.', pos: 'MID' }, { name: 'Пополитов Г.', pos: 'MID' }, { name: 'Соколов А.', pos: 'MID' },
    { name: 'Калинский Н.', pos: 'MID' }, { name: 'Ишков И.', pos: 'MID' },
    { name: 'Грулев В.', pos: 'FWD' }, { name: 'Калмыков А.', pos: 'FWD' }, { name: 'Эльдарушев А.', pos: 'FWD' },
  ];
  const POS_LABEL = { GK: 'ВР', DEF: 'ЗАЩ', MID: 'ПЗ', FWD: 'НАП' };

  const TOURNAMENTS = [
    {
      id: 'pari-h2h', name: 'PARI H2H League', kind: 'series', badge: 'H2H', formatLabel: 'H2H', tone: 'green',
      subtitle: 'Титульный партнёр Лиги PARI', status: 'open', base: 12, total: 16, rounds: 3, roundStepDays: 1,
      seed: 20261218, cardLabel: 'Спонсорский турнир', logo: LOGOS.pari, logoAlt: 'PARI',
      dateOpen: new Date(2026, 11, 11, 10, 0), dateClose: new Date(2026, 11, 17, 18, 0),
      dateStart: new Date(2026, 11, 18, 20, 0), dateEnd: new Date(2026, 11, 20, 23, 59),
    },
    {
      id: 'fnl-h2h', name: 'ФНЛ H2H League', kind: 'series', badge: 'H2H', formatLabel: 'H2H', tone: 'green',
      subtitle: 'Официальный H2H-турнир ФНЛ Fantasy', status: 'open', base: 9, total: 16, rounds: 3, roundStepDays: 1,
      seed: 20261225, cardLabel: 'Турнир лиги', logo: LOGOS.fnl, logoAlt: 'ФНЛ',
      dateOpen: new Date(2026, 11, 15, 10, 0), dateClose: new Date(2026, 11, 24, 18, 0),
      dateStart: new Date(2026, 11, 25, 20, 0), dateEnd: new Date(2026, 11, 27, 23, 59),
    },
    {
      id: 'king-of-the-hill', name: 'Царь горы', kind: 'koth', badge: 'Царь горы', formatLabel: 'Царь горы', tone: 'gold',
      subtitle: '4 тура · очки не суммируются', status: 'open', base: 148, total: null, unlimited: true, rounds: 4,
      roundStepDays: 7, cuts: [50, 25, 10, 1], seed: 20261218, cardLabel: 'Формат Арены', logo: LOGOS.fnl, logoAlt: 'ФНЛ',
      dateOpen: new Date(2026, 11, 11, 10, 0), dateClose: new Date(2026, 11, 17, 18, 0),
      dateStart: new Date(2026, 11, 18, 20, 0), dateEnd: new Date(2027, 0, 8, 23, 59),
    },
  ];

  const HERO = {
    all: {
      title: 'Арена турниров',
      text: 'Это Арена фэнтези-турниров ФНЛ Fantasy. Здесь H2H-дуэли, «Царь горы» и приватные лиги. Выбирай формат, собирай состав, участвуй и выигрывай.',
      art: 'all',
    },
    h2h: {
      title: 'H2H-турниры',
      text: 'Head-to-head — это дуэли один на один. В каждом туре участники разбиваются на пары, победа приносит 3 очка, а победителя определяют сумма очков и фэнтези-результат.',
      art: 'h2h',
    },
    koth: {
      title: 'Царь горы',
      text: 'Формат на вылет: 4 тура, очки каждого тура считаются отдельно и не суммируются. После каждого тура часть участников выбывает, в четвёртом определяется победитель.',
      art: 'koth',
    },
    leagues: {
      title: 'Лиги',
      text: 'Приватные турниры для друзей и команды: создайте лигу, пригласите участников по ссылке и соревнуйтесь по сумме очков в общем зачёте.',
      art: 'leagues',
    },
  };

  /* ---------- пользователь и хранилище ---------- */
  const currentUser = () => storage.get(LS.user, null);
  const userId = (name) => `u:${name.trim().toLowerCase()}`;
  const setUser = (user) => {
    if (user) storage.set(LS.user, user);
    else { try { localStorage.removeItem(LS.user); } catch (e) { /* ignore */ } }
  };
  const memberships = () => storage.get(LS.members, {});
  const joinedIds = () => {
    const user = currentUser();
    if (!user) return [];
    return memberships()[user.id] || [];
  };
  const isJoined = (t) => joinedIds().includes(t.id);
  const setJoined = (t, join) => {
    const user = currentUser();
    if (!user) return;
    const all = memberships();
    const set = new Set(all[user.id] || []);
    if (join) set.add(t.id); else set.delete(t.id);
    all[user.id] = [...set];
    storage.set(LS.members, all);
  };

  const readLeagues = () => {
    const s = storage.get(LS.leagues, { leagues: [] });
    if (!Array.isArray(s.leagues)) s.leagues = [];
    return s;
  };
  const writeLeagues = (s) => storage.set(LS.leagues, s);
  const myLeagues = (user) => readLeagues().leagues.filter((l) => (l.members || []).some((m) => m.id === user.id));
  const myOwnedLeague = (user) => readLeagues().leagues.find((l) => l.ownerId === user.id) || null;
  const sortedLeagueMembers = (league) => (league.members || [])
    .map((m) => ({ ...m, _p: 100 + (hashString(`league:${league.id}:${m.id}`) % 900) }))
    .sort((a, b) => b._p - a._p);
  const leagueInviteUrl = (league) => {
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('league', league.inviteHash);
    url.hash = '';
    return url.href;
  };

  /* ---------- генерация участников и турниров ---------- */
  const membersFor = (t, user) => {
    const rng = mulberry32(hashString(`${t.id}:${t.seed}:members`));
    const real = shuffle(NAME_POOL.slice(), rng);
    const rest = shuffle(makeNamePool().slice(NAME_POOL.length), rng);
    const names = [...real, ...rest].slice(0, t.base);
    const members = names.map((name, i) => ({ id: `m${i}`, name }));
    if (user && isJoined(t)) {
      const clean = members.filter((m) => m.name.toLowerCase() !== user.name.toLowerCase());
      clean.push({ id: 'me', name: user.name, isMe: true });
      return clean;
    }
    return members;
  };

  const tourDate = (t, round) => {
    const d = new Date(t.dateStart.getTime());
    d.setDate(d.getDate() + (round - 1) * (t.roundStepDays || 1));
    return d;
  };
  const playerPoints = (rng, pos) => {
    const max = { GK: 10, DEF: 12, MID: 15, FWD: 20 }[pos] || 10;
    return Math.round(rng() * max * 2) / 2;
  };
  const makeLineup = (rng) => {
    const pick = (pos, count) => shuffle(PLAYER_POOL.filter((p) => p.pos === pos), rng).slice(0, count);
    const gk = pick('GK', 2); const def = pick('DEF', 5); const mid = pick('MID', 5); const fwd = pick('FWD', 3);
    const starters = [
      { ...gk[0], points: playerPoints(rng, 'GK'), played: rng() > 0.08 },
      ...def.slice(0, 4).map((p) => ({ ...p, points: playerPoints(rng, 'DEF'), played: rng() > 0.08 })),
      ...mid.slice(0, 4).map((p) => ({ ...p, points: playerPoints(rng, 'MID'), played: rng() > 0.08 })),
      ...fwd.slice(0, 2).map((p) => ({ ...p, points: playerPoints(rng, 'FWD'), played: rng() > 0.08 })),
    ];
    const bench = [
      { ...gk[1], points: playerPoints(rng, 'GK'), used: false },
      { ...def[4], points: playerPoints(rng, 'DEF'), used: false },
      { ...mid[4], points: playerPoints(rng, 'MID'), used: false },
      { ...fwd[2], points: playerPoints(rng, 'FWD'), used: false },
    ];
    let total = 0;
    starters.forEach((s) => {
      if (s.played) { s.counted = true; total += s.points; }
      else { s.counted = false; const sub = bench.find((b) => b.pos === s.pos && !b.used); if (sub) { sub.used = true; total += sub.points; } }
    });
    return { starters, bench, total };
  };

  const buildDemoMatch = (t, members) => {
    if (members.length < 2) return null;
    const rng = mulberry32(hashString(`${t.id}:demo-match`));
    const l1 = makeLineup(rng); const l2 = makeLineup(rng);
    return {
      id: `demo:${t.id}`, isDemo: true, team1: members[0], team2: members[1],
      score1: l1.total, score2: l2.total, lineup1: l1, lineup2: l2, status: 'finished',
    };
  };

  const h2hData = (t, user) => {
    const members = membersFor(t, user);
    const joined = Boolean(user && isJoined(t));
    const demo = buildDemoMatch(t, members);
    const rng = mulberry32(hashString(`${t.id}:${t.seed}:schedule`));
    const roundsData = [];
    for (let round = 1; round <= (t.rounds || 1); round += 1) {
      let shuffled = shuffle(members, rng);
      // как в QJL: участник, который только что зарегистрировался, должен играть,
      // а не получать «пропуск тура» — при нечётном числе участников не оставляем его последним
      if (shuffled.length % 2 === 1 && shuffled.length > 1) {
        const meIndex = shuffled.findIndex((m) => m.isMe);
        if (meIndex === shuffled.length - 1) {
          shuffled = [shuffled[meIndex], ...shuffled.slice(0, meIndex)];
        }
      }
      const matches = [];
      for (let i = 0; i < shuffled.length; i += 2) {
        const a = shuffled[i]; const b = shuffled[i + 1] || null;
        matches.push({
          id: `${t.id}-r${round}-m${i / 2}`, tour: round, stageName: `Тур ${round}`,
          team1: a, team2: b, score1: null, score2: null, status: b ? 'upcoming' : 'bye',
        });
      }
      roundsData.push({ name: `Тур ${round}`, round, matches });
    }
    const standings = members.slice().sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    standings.forEach((m, i) => {
      m.place = i + 1;
      m.stats = m.stats || { games: 0, wins: 0, draws: 0, loses: 0, points: 0, total: 0 };
    });
    return { members, joined, demo, roundsData, standings };
  };

  const kothData = (t, user) => {
    const members = membersFor(t, user);
    const rounds = t.rounds || 4;
    const cuts = t.cuts || [50, 25, 10, 1];
    const ms = members.map((m) => {
      const rng = mulberry32(hashString(`${t.id}:${t.seed}:koth:${m.id}`));
      return { ...m, roundPoints: Array.from({ length: rounds }, () => Math.round((60 + rng() * 100) * 100) / 100) };
    });
    const userEntry = ms.find((m) => m.isMe) || null;
    const sortRound = (pool, round) => pool.slice().sort((a, b) => (
      ((b.roundPoints[round - 1] || 0) - (a.roundPoints[round - 1] || 0)) || a.name.localeCompare(b.name, 'ru')
    ));
    const setTarget = (target, pool, round, rank) => {
      const others = pool.filter((m) => m !== target).map((m) => m.roundPoints[round - 1]).sort((a, b) => b - a);
      if (!others.length) return;
      let value;
      if (rank <= 1) value = others[0] + 1;
      else if (rank >= pool.length) value = others[others.length - 1] - 1;
      else value = (others[rank - 2] + others[rank - 1]) / 2;
      target.roundPoints[round - 1] = Number(value.toFixed(4));
    };
    const allParticipants = ms.slice().sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    if (userEntry) setTarget(userEntry, ms, 1, 37);
    const after1 = sortRound(ms, 1); const stage1 = after1.slice(0, cuts[0]);
    if (userEntry && stage1.includes(userEntry)) setTarget(userEntry, stage1, 2, 29);
    const after2 = sortRound(stage1, 2); const stage2 = after2.slice(0, cuts[1]);
    const after3 = sortRound(stage2, 3); const stage3 = after3.slice(0, cuts[2]);
    const after4 = sortRound(stage3, 4); const stage4 = after4.slice(0, cuts[3]);
    const stages = [
      { key: 'all', label: 'Все участники', round: 0, participants: allParticipants, pool: allParticipants, pointsRound: 0 },
      { key: 'top50', label: `ТОП ${cuts[0]}`, round: 1, participants: stage1, pool: after1, pointsRound: 1 },
      { key: 'top25', label: `ТОП ${cuts[1]}`, round: 2, participants: stage2, pool: after2, pointsRound: 2 },
      { key: 'top10', label: `ТОП ${cuts[2]}`, round: 3, participants: stage3, pool: after3, pointsRound: 3 },
      { key: 'winner', label: `ТОП ${cuts[3]}`, round: 4, participants: stage4, pool: after4, pointsRound: 4 },
    ];
    let userPath = null;
    if (userEntry) {
      const inStages = [true, stage1.includes(userEntry), stage2.includes(userEntry), stage3.includes(userEntry), stage4.includes(userEntry)];
      const stageRanks = [null, after1.indexOf(userEntry) + 1,
        stage1.includes(userEntry) ? after2.indexOf(userEntry) + 1 : null,
        stage2.includes(userEntry) ? after3.indexOf(userEntry) + 1 : null,
        stage3.includes(userEntry) ? after4.indexOf(userEntry) + 1 : null];
      let eliminatedAt = null;
      if (!inStages[1]) eliminatedAt = 1;
      else if (!inStages[2]) eliminatedAt = 2;
      else if (!inStages[3]) eliminatedAt = 3;
      else if (!inStages[4]) eliminatedAt = 4;
      userPath = { user: userEntry, inStages, stageRanks, eliminatedAt, eliminationRank: eliminatedAt ? stageRanks[eliminatedAt] : null };
    }
    return { members: ms, stages, userPath, joined: Boolean(userEntry) };
  };

  /* ---------- общие фрагменты ---------- */
  const state = {
    format: 'all', sort: 'date', tournamentId: null, stageIndex: 0, kothStage: 0, matchIndex: new Map(),
  };
  const params = new URLSearchParams(window.location.search);
  if (['all', 'h2h', 'koth', 'leagues'].includes(params.get('format'))) state.format = params.get('format');
  if (params.get('tournament')) state.tournamentId = params.get('tournament');
  if (params.get('stage') != null) state.kothStage = Math.max(0, Number(params.get('stage')) || 0);

  let pendingAction = null;
  let pendingInviteHash = params.get('league') || null;
  let lastInviteLink = '';
  let toastTimer = null;

  const toast = (text) => {
    const el = $('#toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('on');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('on'), 2600);
  };

  const openModal = (html, size) => {
    const modal = $('#modal');
    if (!modal) return;
    modal.innerHTML = `<div class="modal-scrim" data-close></div>
      <div class="modal-panel${size ? ` ${size}` : ''}" role="dialog" aria-modal="true">
        <button class="modal-close" type="button" data-close aria-label="Закрыть">✕</button>
        <div id="modalBody">${html}</div>
      </div>`;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      const focusEl = modal.querySelector('input, button');
      if (focusEl) focusEl.focus();
    }, 30);
  };
  const closeModal = () => {
    const modal = $('#modal');
    if (modal) { modal.hidden = true; modal.innerHTML = ''; }
    document.body.style.overflow = '';
  };

  const logoSpan = (t) => (
    t.logo
      ? `<span class="logo"><img src="${t.logo}" alt="${esc(t.logoAlt || t.name)}"></span>`
      : `<span class="logo logo-text">${esc(t.badge || 'H2H')}</span>`
  );

  const badgeMarkup = (t) => {
    if (t.status === 'finished') return '<span class="badge finished">Завершён</span>';
    if (t.status === 'open') return '<span class="badge open">Набор открыт</span>';
    return '<span class="badge upcoming">Скоро</span>';
  };

  const actionMarkup = (t, user) => {
    const joined = Boolean(user && isJoined(t));
    if (t.status === 'open') {
      return joined
        ? `<button class="btn ghost" type="button" data-leave="${t.id}">${icon('logout')} Покинуть</button>`
        : `<button class="btn primary" type="button" data-join="${t.id}">${icon('plus')} Зарегистрироваться</button>`;
    }
    if (t.status === 'upcoming') return `<span class="badge upcoming">Набор с ${formatDate(t.dateOpen)}</span>`;
    if (t.status === 'finished') return '<span class="badge finished">Турнир завершён</span>';
    return joined
      ? `<button class="btn ghost" type="button" data-leave="${t.id}">${icon('logout')} Покинуть</button>`
      : '<span class="badge finished">Регистрация закрыта</span>';
  };

  const cardMarkup = (t, user) => {
    const joined = Boolean(user && isJoined(t));
    const count = membersFor(t, user).length;
    const percent = t.total ? Math.min(100, Math.round((count / t.total) * 100)) : 0;
    const countHtml = t.unlimited
      ? `<div class="count">${count}<small>участников</small></div>`
      : `<div class="count">${count}<small>/ ${t.total} ${participantsWord(t.total)}</small></div>`;
    const extra = t.unlimited
      ? `<div class="rule">${icon('crown')} ${esc((t.cuts || [50, 25, 10, 1]).join(' → '))}</div>`
      : `<div class="progress"><i style="width:${percent}%"></i></div>`;
    return `<article class="card">
      <div class="card-partner">
        <span class="label">${esc(t.cardLabel || (t.kind === 'koth' ? 'Формат Арены' : 'Спонсорский турнир'))}</span>
        ${logoSpan(t)}
      </div>
      <div class="card-body">
        <div class="card-head">
          <span class="card-format">${icon(t.kind === 'koth' ? 'crown' : 'duel')} ${esc(t.formatLabel || 'H2H')}</span>
          ${badgeMarkup(t)}
        </div>
        <h3>${esc(t.name)}</h3>
        <p class="card-sub">${esc(t.subtitle)}</p>
        <div class="card-meta">
          <div><span>Даты проведения</span><b>${formatDateRange(t.dateStart, t.dateEnd)}</b></div>
          <div><span>Регистрация до</span><b>${formatDateTime(t.dateClose)}</b></div>
        </div>
      </div>
      <div class="card-side">
        ${countHtml}
        ${extra}
        <div class="card-actions">
          <button class="btn ghost" type="button" data-detail="${t.id}">${icon('info')} Подробнее</button>
          ${actionMarkup(t, user)}
        </div>
      </div>
    </article>`;
  };

  const standingsTableMarkup = (standings) => {
    const rows = standings.map((m, index) => {
      const place = index + 1;
      const placeClass = place <= 3 ? ` p${place}` : '';
      const stats = m.stats || { games: 0, wins: 0, draws: 0, loses: 0, points: 0, total: 0 };
      return `<tr class="${m.isMe ? 'me' : ''}">
        <td><span class="place${placeClass}">${place}</span></td>
        <td><span class="person">${avatarMarkup(m.name, 'sm')}<span>${esc(m.name)}${m.isMe ? '<em class="me-tag">вы</em>' : ''}</span></span></td>
        <td class="num">${stats.games}</td>
        <td class="num col-wins">${stats.wins}</td>
        <td class="num col-draws">${stats.draws}</td>
        <td class="num col-losses">${stats.loses}</td>
        <td class="num">${stats.points}</td>
        <td class="num">${formatPoints(stats.total)}</td>
      </tr>`;
    }).join('');
    return `<div class="table-wrap"><table class="standings-table">
      <thead><tr><th>№</th><th>Участник</th><th>И</th><th class="col-wins">В</th><th class="col-draws">Н</th><th class="col-losses">П</th><th>О</th><th>Всего</th></tr></thead>
      <tbody>${rows}</tbody></table></div>`;
  };

  const FORM_ICON = { win: 'check', draw: 'equals', loss: 'minus' };
  const formFor = (name, seed) => {
    const rng = mulberry32(hashString(`form:${seed}:${name}`));
    return Array.from({ length: 5 }, () => {
      const r = rng();
      const kind = r > 0.62 ? 'win' : r > 0.4 ? 'draw' : 'loss';
      return { kind, points: Math.round((60 + rng() * 80) * 10) / 10 };
    });
  };
  const formMarkup = (name, seed) => (
    `<span class="mform" aria-label="Последние 5 матчей">${formFor(name, seed).map((f) => (
      `<span class="form-dot ${f.kind}" title="${f.kind === 'win' ? 'Победа' : f.kind === 'draw' ? 'Ничья' : 'Поражение'}">${icon(FORM_ICON[f.kind])}</span>`
    )).join('')}</span>`
  );
  const formPillsMarkup = (name, seed) => (
    `<div class="form-pills">${formFor(name, seed).map((f) => (
      `<span class="form-pill ${f.kind}">${esc(formatPoints(f.points))}</span>`
    )).join('')}</div>`
  );

  const opponentMarkup = (t, user, data, stage) => {
    if (!user || !data.joined) {
      return `<div class="empty-note">${icon('users')}<span>Зарегистрируйтесь в турнире, чтобы увидеть следующего соперника и его статистику.</span></div>`;
    }
    if (!stage) return `<div class="empty-note">${icon('users')}<span>Соперник появится после формирования расписания.</span></div>`;
    const match = stage.matches.find((m) => (m.team1 && m.team1.isMe) || (m.team2 && m.team2.isMe));
    if (!match) return `<div class="empty-note">${icon('users')}<span>Соперник ещё не определён.</span></div>`;
    if (match.status === 'bye' || !match.team2) return `<div class="empty-note">${icon('clock')}<span>В этом туре вы пропускаете — соперника нет.</span></div>`;
    const opponent = match.team1 && match.team1.isMe ? match.team2 : match.team1;
    const rank = 1 + (hashString(`global-rank:${t.id}:${opponent.name}`) % 30);
    const rating = Math.max(419, 615 - (rank - 1) * 6 - (hashString(`rating:${t.id}:${opponent.name}`) % 10));
    const place = opponent.place || (data.standings.findIndex((m) => m.name === opponent.name) + 1) || '—';
    const total = data.members.length;
    const form = formFor(opponent.name, t.id);
    const wins = form.filter((f) => f.kind === 'win').length;
    const draws = form.filter((f) => f.kind === 'draw').length;
    const losses = form.filter((f) => f.kind === 'loss').length;
    const average = form.reduce((sum, f) => sum + f.points, 0) / form.length;
    return `<div class="opponent">
      <div class="opp-main">${avatarMarkup(opponent.name, 'lg')}<div class="opp-who"><b>${esc(opponent.name)}</b><span>${rating} очков в общем рейтинге</span></div></div>
      <div class="opp-form-card">
        <div class="form-label">Последние 5 матчей</div>
        <div class="form-pills">${form.map((f) => `<span class="form-pill ${f.kind}">${esc(formatPoints(f.points))}</span>`).join('')}</div>
        <div class="opp-placeholder"><span class="opp-dash">—</span><span>Пример заглушки: матч ещё не сыгран</span></div>
      </div>
      <div class="opp-stats">
        <div class="opp-stat"><span>Общий рейтинг</span><b>#${rank}</b><small>из 30</small></div>
        <div class="opp-stat"><span>В турнире</span><b>#${place}</b><small>из ${total}</small></div>
        <div class="opp-stat"><span>Средние очки</span><b>${average.toFixed(1)}</b><small>за 5 матчей</small></div>
        <div class="opp-stat"><span>Форма</span><b>${wins}–${draws}–${losses}</b><small>В–Н–П</small></div>
      </div>
      <div class="opp-sponsor">
        <span class="opp-sponsor-label">Спонсор турнира</span>
        ${t.logo ? `<img src="${t.logo}" alt="${esc(t.logoAlt || t.name)}">` : ''}
        <span class="opp-sponsor-text">${esc(t.subtitle)}</span>
      </div>
    </div>`;
  };

  const matchMarkup = (t, m) => {
    if (m.status === 'bye' || !m.team2) {
      return `<div class="match-item"><div class="match is-bye">
        <div class="match-team left"><span class="match-player">${avatarMarkup(m.team1.name, 'sm')}<b>${esc(m.team1.name)}</b></span></div>
        <span class="match-soon">${icon('clock')} Пропуск тура</span>
      </div></div>`;
    }
    const upcoming = m.status === 'upcoming';
    const score1 = upcoming ? '—' : esc(formatPoints(m.score1));
    const score2 = upcoming ? '—' : esc(formatPoints(m.score2));
    const stateLabel = upcoming ? 'Не сыгран' : m.isDemo ? 'Пример · завершён' : 'Сыгран';
    const cls = `match${upcoming ? ' is-upcoming' : ''}${m.isDemo ? ' is-demo' : ''}`;
    const action = upcoming
      ? `<span class="match-soon">${icon('clock')} Ожидается</span>`
      : `<button class="match-more" type="button" data-match-more="${esc(m.id)}" aria-expanded="false">${icon('info')} Подробнее</button>`;
    return `<div class="match-item">
      <div class="${cls}">
        <div class="match-team left"><span class="match-player">${avatarMarkup(m.team1.name, 'sm')}<b>${esc(m.team1.name)}</b></span>${upcoming ? '' : formMarkup(m.team1.name, t.id)}</div>
        <div class="match-center"><div class="match-score"><b>${score1}</b><i>:</i><b>${score2}</b></div><span class="match-state">${stateLabel}</span></div>
        <div class="match-team right"><span class="match-player"><b>${esc(m.team2.name)}</b>${avatarMarkup(m.team2.name, 'sm')}</span>${upcoming ? '' : formMarkup(m.team2.name, t.id)}</div>
        ${action}
      </div>
    </div>`;
  };

  const comparePoints = (own, opponent) => {
    if (own == null && opponent == null) return 'equal';
    if (own == null) return 'lower';
    if (opponent == null) return 'higher';
    if (own > opponent) return 'higher';
    if (own < opponent) return 'lower';
    return 'equal';
  };
  const effectivePoints = (player, bench) => {
    if (!player) return null;
    if (!bench && player.played === false) return null;
    return player.points;
  };
  const lineupBaseTotal = (lineup) => (lineup.starters || []).filter((p) => p.played).reduce((sum, p) => sum + p.points, 0);
  const lineupSubsTotal = (lineup) => (lineup.bench || []).filter((p) => p.used).reduce((sum, p) => sum + p.points, 0);

  const matchPlayerRowMarkup = (player, bench, compare) => {
    const out = !bench && player.played === false;
    const used = bench && player.used;
    const title = out ? 'Не вышел на поле' : used ? 'Вышел на замену' : '';
    return `<div class="mplayer${out ? ' out' : ''}${used ? ' used' : ''}"${title ? ` title="${title}"` : ''}>
      <span class="pos">${POS_LABEL[player.pos] || player.pos}</span>
      <span class="nm">${esc(player.name)}</span>
      <span class="pts is-${compare}">${out ? '—' : esc(formatPoints(player.points))}</span>
    </div>`;
  };
  const matchLineupColumnMarkup = (lineup, opponentLineup, bench) => {
    const players = bench ? lineup.bench : lineup.starters;
    const opponents = opponentLineup ? (bench ? opponentLineup.bench : opponentLineup.starters) : [];
    return `<div class="match-col">${players.map((player, index) => {
      const compare = comparePoints(effectivePoints(player, bench), effectivePoints(opponents[index], bench));
      return matchPlayerRowMarkup(player, bench, compare);
    }).join('')}</div>`;
  };
  const matchDetailMarkup = (m, t) => {
    if (!m.lineup1 || !m.lineup2) return '';
    const teamBlock = (team, score, scoreClass, lineup) => `<div class="md-team">
      <span class="md-label">Последние 5 матчей</span>
      ${formPillsMarkup(team.name, t.id)}
      <b class="md-name">${esc(team.name)}</b>
      <span class="md-total is-${scoreClass}">${esc(formatPoints(score))}</span>
      <div class="md-breakdown"><span>Основа <b>${esc(formatPoints(lineupBaseTotal(lineup)))}</b></span><span>Замены учтено <b>${esc(formatPoints(lineupSubsTotal(lineup)))}</b></span></div>
    </div>`;
    return `<div class="match-detail">
      <div class="md-head">
        ${teamBlock(m.team1, m.score1, comparePoints(m.score1, m.score2), m.lineup1)}
        ${teamBlock(m.team2, m.score2, comparePoints(m.score2, m.score1), m.lineup2)}
      </div>
      <div class="md-section">Основа</div>
      <div class="md-columns">${matchLineupColumnMarkup(m.lineup1, m.lineup2, false)}${matchLineupColumnMarkup(m.lineup2, m.lineup1, false)}</div>
      <div class="md-section">Замена</div>
      <div class="md-columns">${matchLineupColumnMarkup(m.lineup1, m.lineup2, true)}${matchLineupColumnMarkup(m.lineup2, m.lineup1, true)}</div>
      <p class="md-note">Запасной учитывается, если основной игрок не вышел на поле.</p>
    </div>`;
  };

  const renderH2HDetail = (t, user) => {
    const data = h2hData(t, user);
    const { members, standings, roundsData, demo, joined } = data;
    const count = members.length;
    const stageIndex = Math.max(0, Math.min(roundsData.length - 1, state.stageIndex || 0));
    state.stageIndex = stageIndex;
    const stage = roundsData[stageIndex] || null;
    const myStatus = joined ? 'Вы участвуете' : 'Можно вступить';
    const stageSelect = roundsData.length
      ? `<label class="stage-select"><span>Тур</span><select data-stage-select>${roundsData.map((s, i) => `<option value="${i}"${i === stageIndex ? ' selected' : ''}>${esc(s.name)} · ${formatDate(tourDate(t, i + 1))}</option>`).join('')}</select></label>`
      : '';
    state.matchIndex = new Map();
    const matches = [];
    if (demo) { state.matchIndex.set(demo.id, demo); matches.push(demo); }
    if (stage) stage.matches.forEach((m) => { state.matchIndex.set(m.id, m); matches.push(m); });
    const notice = t.status === 'open'
      ? `<div class="notice">${icon('clock')}<span><b>Турнир стартует ${formatDateTime(t.dateStart)}.</b> Таблица и результаты матчей появятся после первого тура.</span></div>`
      : '';
    return `<button class="back" type="button" data-back>${icon('arrowLeft')} К турнирам</button>
      <div class="detail-head">
        <div class="detail-logo">${logoSpan(t)}</div>
        <div class="detail-title">
          <span class="detail-kicker">H2H · ${t.kind === 'series' ? 'СПОНСОРСКИЙ ТУРНИР' : 'ТУРНИР'}</span>
          <h1>${esc(t.name)}</h1>
          <p>${esc(t.subtitle)} · ${count} ${participantsWord(count)}</p>
        </div>
        <div class="detail-head-right">
          ${joined ? `<span class="joined">${icon('check')} Вы в турнире</span>` : ''}
          <div class="detail-actions">${actionMarkup(t, user)}</div>
        </div>
      </div>
      <div class="stats-row">
        <div class="stat"><span class="label">${icon('users')}Участники</span><b>${count} / ${t.total}</b></div>
        <div class="stat"><span class="label">${icon('calendar')}Даты</span><b class="small">${formatDateRange(t.dateStart, t.dateEnd)}</b></div>
        <div class="stat"><span class="label">${icon('duel')}Формат</span><b class="small">H2H</b></div>
        <div class="stat"><span class="label">${icon(joined ? 'check' : 'info')}Мой статус</span><b class="small">${myStatus}</b></div>
      </div>
      ${notice}
      <div class="detail-grid">
        <section class="panel">
          <div class="panel-head"><h2>${icon('table')}Турнирная таблица</h2><span class="panel-sub">${count} ${participantsWord(count)} · прокрутка</span></div>
          ${standingsTableMarkup(standings)}
        </section>
        <div class="side">
          <section class="panel">
            <div class="panel-head"><h2>${icon('users')}Следующий соперник</h2><span class="panel-sub">${stage ? `${esc(stage.name)} · ${formatDate(tourDate(t, stageIndex + 1))}` : '—'}</span></div>
            ${opponentMarkup(t, user, data, stage)}
          </section>
        </div>
      </div>
      <section class="panel" id="matches" style="margin-top:10px">
        <div class="panel-head"><h2>${icon('duel')}Матчи</h2>${stageSelect}</div>
        ${matches.length ? `<div class="matches">${matches.map((m) => matchMarkup(t, m)).join('')}</div>` : `<div class="empty-note">${icon('calendar')}<span>Расписание матчей появится после старта турнира.</span></div>`}
      </section>`;
  };

  const kothTableMarkup = (t, stage) => {
    const cut = stage.round ? stage.participants.length : null;
    const rows = [];
    stage.pool.forEach((m, index) => {
      const place = index + 1;
      const placeClass = place <= 3 ? ` p${place}` : '';
      const points = stage.pointsRound ? m.roundPoints[stage.pointsRound - 1] : null;
      let status = '—'; let statusClass = 'is-neutral';
      if (stage.round) {
        if (index < cut) { status = stage.round === 4 ? 'Победитель' : 'Прошёл'; statusClass = stage.round === 4 ? 'is-winner' : 'is-through'; }
        else { status = 'Вылетел'; statusClass = 'is-out'; }
      }
      rows.push(`<tr class="${m.isMe ? 'me' : ''}">
        <td><span class="place${placeClass}">${place}</span></td>
        <td><span class="person">${avatarMarkup(m.name, 'sm')}<span>${esc(m.name)}${m.isMe ? '<em class="me-tag">вы</em>' : ''}</span></span></td>
        <td class="num">${points == null ? '—' : `<b>${formatPoints(points)}</b>`}</td>
        <td><span class="koth-status ${statusClass}">${status}</span></td>
      </tr>`);
      if (stage.round && index + 1 === cut && index + 1 < stage.pool.length) {
        const label = stage.round === 4 ? 'Линия отсечения · победитель' : `Линия отсечения · остаются ${cut} ${participantsWord(cut)}`;
        rows.push(`<tr class="cut-row"><td colspan="4">${icon('users')} ${label}</td></tr>`);
      }
    });
    return `<div class="table-wrap short"><table class="koth-table">
      <thead><tr><th>№</th><th>Участник</th><th>${stage.pointsRound ? 'Очки тура' : 'Очки'}</th><th>Статус</th></tr></thead>
      <tbody>${rows.join('')}</tbody></table></div>`;
  };

  const kothWinnerMarkup = (t, stage) => {
    const winner = stage.participants[0];
    if (!winner) return `<div class="empty-note">${icon('crown')}<span>Победитель пока не определён.</span></div>`;
    const points = winner.roundPoints[stage.pointsRound - 1];
    return `<div class="winner">
      <span class="crown">${icon('crown')}</span>
      <span class="kicker2">Победитель Царя горы</span>
      <div class="winner-person">${avatarMarkup(winner.name, 'xl')}<div><h3>${esc(winner.name)}</h3><p>${formatPoints(points)} очков в финальном туре</p></div></div>
      <div class="winner-meta">Тур ${stage.round} · ${formatDate(tourDate(t, stage.round))}</div>
    </div>`;
  };

  const kothProfileMarkup = (t, data, stageIndex, user) => {
    const path = data.userPath;
    if (!user || !path) {
      const who = user
        ? `<b>${esc(user.name)}</b><span>Вы пока не зарегистрированы в «Царе горы». Вступите в турнир, чтобы увидеть свой путь.</span>`
        : '<b>Вы не авторизованы</b><span>Войдите и зарегистрируйтесь, чтобы увидеть свой профиль.</span>';
      return `<div class="profile"><div class="profile-person">${avatarMarkup(user ? user.name : 'Гость', 'lg')}<div class="who">${who}</div></div></div>`;
    }
    const stage = data.stages[stageIndex];
    const inStage = path.inStages[stageIndex];
    const isWinner = inStage && stageIndex === data.stages.length - 1;
    let tone = ''; let iconName = 'info'; let title = ''; let text = '';
    if (stageIndex === 0) { title = 'Вы зарегистрировались'; text = `По итогам следующего тура вам надо попасть в ТОП ${t.cuts[0]}.`; }
    else if (isWinner) { iconName = 'crown'; title = 'Поздравляем!'; text = 'Вы победили в «Царе горы» и заняли первое место.'; }
    else if (inStage) { iconName = 'check'; title = 'Поздравляем!'; text = `Вы попали в ${stage.label}, заняв ${path.stageRanks[stageIndex]}-е место.`; }
    else {
      tone = ' bad'; iconName = 'info';
      const round = path.eliminatedAt || stage.round;
      const rank = path.eliminationRank || path.stageRanks[round];
      title = 'К сожалению'; text = `По итогам ${round}-го тура вы заняли ${rank}-е место и не прошли далее.`;
    }
    const rank = stageIndex === 0 ? null : inStage ? path.stageRanks[stageIndex] : path.eliminationRank;
    return `<div class="profile">
      <div class="profile-person">${avatarMarkup(path.user.name, 'lg')}<div class="who"><b>${esc(path.user.name)}</b><span>Ваш профиль</span></div>${rank ? `<span class="profile-rank">#${rank}</span>` : ''}</div>
      <div class="profile-msg${tone}"><span class="svg">${icon(iconName)}</span><div><b>${title}</b><p>${text}</p></div></div>
    </div>`;
  };

  const kothLadderMarkup = (t, data, activeIndex) => (
    `<div class="ladder">${data.stages.map((stage, index) => {
      const isFinal = index === data.stages.length - 1;
      const label = index === 0 ? 'Все участники' : stage.label;
      const sub = index === 0 ? `${stage.participants.length} ${participantsWord(stage.participants.length)}` : formatDate(tourDate(t, stage.round));
      const chip = index === 0 ? 'Старт' : isFinal ? 'Финал' : `Тур ${stage.round}`;
      return `<button class="ladder-item${index === activeIndex ? ' on' : ''}" type="button" data-koth-stage="${index}" aria-pressed="${index === activeIndex}">
        <span class="ladder-num">${index === 0 ? '★' : stage.round}</span>
        <span class="ladder-main"><b>${esc(label)}</b><span>${sub}</span></span>
        <span class="ladder-chip${isFinal ? ' final' : ''}">${chip}</span>
      </button>`;
    }).join('')}</div>`
  );

  const syncKothTableHeight = () => {
    const detail = $('#detailView');
    if (!detail) return;
    const grid = detail.querySelector('.koth-grid');
    const panel = grid && grid.querySelector('.koth-table-panel');
    const wrap = panel && panel.querySelector('.table-wrap');
    const side = grid && grid.querySelector('.side');
    if (!grid || !panel || !wrap || !side) return;
    if (window.innerWidth <= 1080) { wrap.style.height = ''; return; }
    const sideChildren = [...side.children];
    const sideGap = parseFloat(getComputedStyle(side).rowGap) || 0;
    const sideHeight = sideChildren.reduce((sum, child) => sum + child.getBoundingClientRect().height, 0)
      + sideGap * Math.max(0, sideChildren.length - 1);
    const panelStyle = getComputedStyle(panel);
    let usedHeight = (parseFloat(panelStyle.paddingTop) || 0) + (parseFloat(panelStyle.paddingBottom) || 0)
      + (parseFloat(panelStyle.borderTopWidth) || 0) + (parseFloat(panelStyle.borderBottomWidth) || 0);
    const head = panel.querySelector('.panel-head');
    if (head) usedHeight += head.getBoundingClientRect().height + (parseFloat(getComputedStyle(head).marginBottom) || 0);
    const winner = panel.querySelector('.winner');
    if (winner) usedHeight += winner.getBoundingClientRect().height + (parseFloat(getComputedStyle(winner).marginBottom) || 0);
    wrap.style.height = `${Math.max(160, Math.floor(sideHeight - usedHeight))}px`;
  };

  const renderKothDetail = (t, user) => {
    const data = kothData(t, user);
    const count = data.members.length;
    const joined = data.joined;
    const stages = data.stages;
    const stageIndex = Math.max(0, Math.min(stages.length - 1, state.kothStage || 0));
    state.kothStage = stageIndex;
    const stage = stages[stageIndex];
    const isFinalStage = stageIndex === stages.length - 1;
    const myStatus = joined ? 'Вы участвуете' : 'Можно вступить';
    const panelTitle = isFinalStage ? 'Победитель' : 'Общая таблица';
    const panelSub = stageIndex === 0
      ? `${stage.participants.length} ${participantsWord(stage.participants.length)}`
      : `${stage.label} · ${formatDate(tourDate(t, stage.round))}`;
    return `<button class="back" type="button" data-back>${icon('arrowLeft')} К турнирам</button>
      <div class="detail-head">
        <div class="detail-logo">${logoSpan(t)}</div>
        <div class="detail-title">
          <span class="detail-kicker">KOTH · ФОРМАТ НА ВЫЛЕТ</span>
          <h1>${esc(t.name)}</h1>
          <p>${esc(t.subtitle)} · ${count} ${participantsWord(count)}</p>
        </div>
        <div class="detail-head-right">
          ${joined ? `<span class="joined">${icon('check')} Вы в турнире</span>` : ''}
          <div class="detail-actions">${actionMarkup(t, user)}</div>
        </div>
      </div>
      <div class="stats-row">
        <div class="stat"><span class="label">${icon('users')}Участники</span><b>${count}</b></div>
        <div class="stat"><span class="label">${icon('calendar')}Даты</span><b class="small">${formatDateRange(t.dateStart, t.dateEnd)}</b></div>
        <div class="stat"><span class="label">${icon('crown')}Формат</span><b class="small">Царь горы</b></div>
        <div class="stat"><span class="label">${icon(joined ? 'check' : 'info')}Мой статус</span><b class="small">${myStatus}</b></div>
      </div>
      <div class="notice">${icon('crown')}<span><b>4 тура, очки не суммируются.</b> После тура на вылет остаются ${t.cuts.slice(0, 3).join(' → ')} участников, в четвёртом туре определяется победитель. Каждый тур начинается с нуля очков.</span></div>
      <div class="detail-grid koth-grid">
        <section class="panel koth-table-panel${isFinalStage ? ' is-final' : ''}">
          <div class="panel-head"><h2>${icon(isFinalStage ? 'crown' : 'table')}${panelTitle}</h2><span class="panel-sub">${panelSub}</span></div>
          ${isFinalStage ? `${kothWinnerMarkup(t, stage)}${kothTableMarkup(t, stage)}` : kothTableMarkup(t, stage)}
        </section>
        <div class="side">
          <section class="panel">
            <div class="panel-head"><h2>${icon('user')}Мой профиль</h2><span class="panel-sub">${stageIndex === 0 ? 'Старт' : stage.label}</span></div>
            ${kothProfileMarkup(t, data, stageIndex, user)}
          </section>
          <section class="panel">
            <div class="panel-head"><h2>${icon('calendar')}Расписание и отсечения</h2><span class="panel-sub">${t.rounds} тура</span></div>
            ${kothLadderMarkup(t, data, stageIndex)}
          </section>
        </div>
      </div>`;
  };

  const syncKothAfterRender = () => {
    const t = state.tournamentId ? TOURNAMENTS.find((x) => x.id === state.tournamentId) : null;
    if (t && t.kind === 'koth') window.requestAnimationFrame(syncKothTableHeight);
  };

  /* ---------- лиги ---------- */
  const emptyState = (title, text, actions) => (
    `<div class="empty"><h3>${title}</h3><p>${text}</p>${actions ? `<div class="empty-actions">${actions}</div>` : ''}</div>`
  );

  const LEAGUE_TONES = ['green', 'gold', 'red', 'mint', 'white'];
  const leagueTone = (league) => LEAGUE_TONES[hashString(String(league.id)) % LEAGUE_TONES.length];

  const leagueRowMarkup = (league, user) => {
    const sorted = sortedLeagueMembers(league);
    const place = sorted.findIndex((m) => m.id === user.id) + 1;
    const owner = league.ownerId === user.id;
    const logo = esc(league.name.trim().slice(0, 2).toUpperCase());
    return `<div class="league-row">
      <div class="league-name"><span class="league-logo tone-${leagueTone(league)}">${logo}</span><div><b>${esc(league.name)}${owner ? '<span class="league-owner">Владелец</span>' : ''}</b><span>${sorted.length} ${participantsWord(sorted.length)} · ${owner ? 'вы владелец' : 'вы участник'}</span></div></div>
      <div class="league-place"><span>Место</span><span class="lp-val"><b>${place || '—'}</b><small>из ${sorted.length}</small></span></div>
      <div class="league-actions">
        <button class="btn ghost small" type="button" data-league-invite="${esc(league.id)}">Пригласить</button>
        <button class="btn ghost small" type="button" data-league-open="${esc(league.id)}">Подробнее</button>
        ${owner
          ? `<button class="btn danger small" type="button" data-league-delete="${esc(league.id)}">Удалить</button>`
          : `<button class="btn ghost small" type="button" data-league-leave="${esc(league.id)}">Выйти</button>`}
      </div>
    </div>`;
  };

  const renderLeagues = () => {
    const view = $('#leagueView');
    if (!view) return;
    const user = currentUser();
    const owned = user ? myOwnedLeague(user) : null;
    const leagues = user ? myLeagues(user) : [];
    const hint = !user
      ? 'Войдите, чтобы создавать лиги и участвовать в них.'
      : owned
        ? `Вы уже создали лигу «${esc(owned.name)}». Можно создать только одну.`
        : 'Название — от 3 до 25 символов.';
    const hintClass = owned ? ' warn' : '';
    let listHtml;
    if (!user) {
      listHtml = emptyState('Нет лиг, в которых вы принимаете участие', 'Войдите в профиль, чтобы создавать приватные лиги и приглашать друзей.',
        `<button class="btn primary" type="button" data-auth="login">Войти</button><button class="btn ghost" type="button" data-auth="register">Зарегистрироваться</button>`);
    } else if (!leagues.length) {
      listHtml = emptyState('Нет лиг, в которых вы принимаете участие', 'Создайте свою лигу выше или примите приглашение по ссылке от друга.', '');
    } else {
      listHtml = `<div class="league-list">${leagues.map((l) => leagueRowMarkup(l, user)).join('')}</div>`;
    }
    view.innerHTML = `<div class="league-intro">
      <div>
        <span class="kicker" style="margin-bottom:6px;font-size:11px">${icon('users')} ПРИВАТНЫЕ ЛИГИ</span>
        <h2>Играйте с друзьями</h2>
        <p>Участники объединяются в собственные турниры: создайте лигу, пригласите друзей и соревнуйтесь по сумме очков.</p>
      </div>
      <form class="league-form" id="leagueForm" novalidate>
        <label class="sr-only" for="leagueName">Название лиги</label>
        <input id="leagueName" type="text" minlength="3" maxlength="25" placeholder="Введите название лиги" autocomplete="off"${owned ? ' disabled' : ''}>
        <button class="btn primary" type="submit" id="leagueSubmit"${owned ? ' disabled' : ''}>Создать лигу</button>
        <p class="league-hint${hintClass}" id="leagueHint">${hint}</p>
      </form>
    </div>
    <section class="panel" style="margin-top:10px">
      <div class="panel-head"><h2>${icon('users')}Мои лиги</h2><span class="panel-sub" id="leagueCount">${leagues.length ? `${leagues.length} ${leagueWord(leagues.length)}` : ''}</span></div>
      ${listHtml}
    </section>`;
  };

  /* ---------- модалки ---------- */
  const openAuthModal = () => {
    openModal(`<h2 class="modal-title">Нужна авторизация</h2>
      <p class="modal-text">Чтобы зарегистрироваться в H2H-турнире, войдите в профиль или создайте аккаунт.</p>
      <div class="modal-actions">
        <button class="btn primary" type="button" data-auth="login">Войти</button>
        <button class="btn ghost" type="button" data-auth="register">Зарегистрироваться</button>
        <button class="btn ghost" type="button" data-close>Отмена</button>
      </div>`);
  };

  const requireAuth = (fn) => {
    if (currentUser()) { fn(); return; }
    pendingAction = fn;
    openAuthModal();
  };

  const openLoginForm = (mode) => {
    const current = currentUser();
    const title = mode === 'register' ? 'Регистрация в Арене' : 'Вход в Арену';
    openModal(`<h2 class="modal-title">${title}</h2>
      <p class="modal-text">Это локальная демо-версия Арены: имя сохранится только в этом браузере (localStorage), без сервера.</p>
      <form id="loginForm">
        <label for="loginName">Имя в турнирах</label>
        <input id="loginName" type="text" maxlength="24" placeholder="Например, Максим" value="${esc(current ? current.name : 'Максим')}" autocomplete="off">
        <div class="modal-row" style="margin-top:14px">
          <button class="btn ghost" type="button" data-close>Отмена</button>
          <button class="btn primary" type="submit">Войти</button>
        </div>
      </form>`);
  };

  const openConfirm = (t, type) => {
    if (!currentUser()) { requireAuth(() => openConfirm(t, type)); return; }
    const join = type === 'join';
    openModal(`<h2 class="modal-title">${join ? 'Вступить в турнир?' : 'Покинуть турнир?'}</h2>
      <p class="modal-text">${join
        ? `Команда появится в списке участников «${esc(t.name)}». После старта турнира регистрация закроется.`
        : `Вы выйдете из «${esc(t.name)}». Вернуться можно будет, пока открыт набор.`}</p>
      <div class="modal-row">
        <button class="btn ghost" type="button" data-close>Отмена</button>
        <button class="btn ${join ? 'primary' : 'ghost'}" type="button" data-confirm="${join ? 'join' : 'leave'}" data-id="${t.id}">${join ? `${icon('plus')} Зарегистрироваться` : `${icon('logout')} Покинуть`}</button>
      </div>`);
  };

  const openLeagueInvite = (league) => {
    lastInviteLink = leagueInviteUrl(league);
    openModal(`<h2 class="modal-title">Пригласить в лигу</h2>
      <p class="modal-text">Отправьте ссылку друзьям. После открытия им предложат вступить в лигу «${esc(league.name)}».</p>
      <div class="invite-link"><input type="text" readonly value="${esc(lastInviteLink)}" aria-label="Ссылка-приглашение"><button class="btn primary small" type="button" data-league-copy>Копировать</button></div>
      <div class="modal-row"><button class="btn ghost" type="button" data-close>Готово</button></div>`, 'wide');
  };

  const openLeagueDetail = (league) => {
    const user = currentUser();
    const sorted = sortedLeagueMembers(league);
    const myIndex = user ? sorted.findIndex((m) => m.id === user.id) : -1;
    const myPlace = myIndex >= 0 ? myIndex + 1 : null;
    const rows = sorted.map((m, i) => {
      const isMe = user && m.id === user.id;
      return `<tr class="${isMe ? 'me' : ''}">
        <td><span class="place${i < 3 ? ` p${i + 1}` : ''}">${i + 1}</span></td>
        <td><b>${esc(m.name)}</b>${isMe ? '<em class="me-tag">вы</em>' : ''}</td>
        <td class="num lp-points">${m._p}</td>
      </tr>`;
    }).join('');
    openModal(`<h2 class="modal-title">Лига «${esc(league.name)}»</h2>
      <p class="modal-text">${sorted.length} ${participantsWord(sorted.length)}${myPlace ? `. Ваше место: ${myPlace} из ${sorted.length}.` : ''}</p>
      <div class="table-wrap league-standings-wrap"><table class="league-standings">
        <thead><tr><th>№</th><th>Участник</th><th class="lp-points">Очки</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      <div class="modal-row" style="margin-top:16px">
        ${user && league.ownerId === user.id ? `<button class="btn ghost" type="button" data-league-invite="${esc(league.id)}">Пригласить</button>` : ''}
        <button class="btn primary" type="button" data-close>Готово</button>
      </div>`, 'xwide');
  };

  const openLeagueConfirm = (league, action) => {
    const remove = action === 'delete';
    openModal(`<h2 class="modal-title">${remove ? 'Удалить лигу?' : 'Покинуть лигу?'}</h2>
      <p class="modal-text">${remove
        ? `Лига «${esc(league.name)}» и её таблица будут удалены без возможности восстановления.`
        : `Вы выйдете из лиги «${esc(league.name)}». Вернуться можно по приглашению.`}</p>
      <div class="modal-row">
        <button class="btn ghost" type="button" data-close>Отмена</button>
        <button class="btn ${remove ? 'danger' : 'ghost'}" type="button" data-confirm-league="${remove ? 'delete' : 'leave'}" data-id="${esc(league.id)}">${remove ? 'Удалить' : 'Выйти'}</button>
      </div>`);
  };

  const clearLeagueQuery = () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('league');
      history.replaceState(null, '', url.href);
    } catch (e) { /* ignore */ }
    pendingInviteHash = null;
  };

  const handleInviteByHash = (hash) => {
    const league = readLeagues().leagues.find((l) => l.inviteHash === hash);
    if (!league) { pendingInviteHash = null; return; }
    const user = currentUser();
    if (!user) {
      pendingInviteHash = hash;
      pendingAction = () => handleInviteByHash(hash);
      openModal(`<h2 class="modal-title">Вас пригласили в лигу «${esc(league.name)}»</h2>
        <p class="modal-text">Войдите или зарегистрируйтесь, чтобы принять приглашение.</p>
        <div class="modal-actions">
          <button class="btn primary" type="button" data-auth="login">Войти</button>
          <button class="btn ghost" type="button" data-auth="register">Зарегистрироваться</button>
          <button class="btn ghost" type="button" data-close>Отмена</button>
        </div>`);
      return;
    }
    if ((league.members || []).some((m) => m.id === user.id)) {
      openModal(`<h2 class="modal-title">Вы уже в лиге «${esc(league.name)}»</h2>
        <p class="modal-text">Лига уже есть в разделе «Мои лиги».</p>
        <div class="modal-row"><button class="btn primary" type="button" data-close>Понятно</button></div>`);
      return;
    }
    pendingInviteHash = hash;
    openModal(`<h2 class="modal-title">Приглашение в лигу «${esc(league.name)}»</h2>
      <p class="modal-text">В лиге уже ${(league.members || []).length} ${participantsWord((league.members || []).length)}. Принять приглашение?</p>
      <div class="modal-row">
        <button class="btn ghost" type="button" data-invite-decline>Отклонить</button>
        <button class="btn primary" type="button" data-invite-accept="${esc(hash)}">Принять</button>
      </div>`);
  };

  const copyText = async (text) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  };

  /* ---------- рендер ---------- */
  const syncQuery = () => {
    try {
      const url = new URL(window.location.href);
      const t = state.tournamentId ? TOURNAMENTS.find((x) => x.id === state.tournamentId) : null;
      if (state.tournamentId) url.searchParams.set('tournament', state.tournamentId);
      else url.searchParams.delete('tournament');
      if (state.format && state.format !== 'all') url.searchParams.set('format', state.format);
      else url.searchParams.delete('format');
      if (t && t.kind === 'koth' && state.kothStage) url.searchParams.set('stage', String(state.kothStage));
      else url.searchParams.delete('stage');
      url.hash = '';
      history.replaceState(null, '', url.href);
    } catch (e) { /* ignore */ }
  };

  const renderUserChip = () => {
    const el = $('#userChip');
    if (!el) return;
    const user = currentUser();
    if (user) {
      el.innerHTML = `${avatarMarkup(user.name, 'sm')}<span class="uname">${esc(user.name)}</span><button class="btn ghost" type="button" data-logout>Выйти</button>`;
    } else {
      el.innerHTML = `<button class="btn primary" type="button" data-auth="login">${icon('user')} Войти</button>`;
    }
  };

  const renderHero = () => {
    const copy = HERO[state.format] || HERO.all;
    const titleEl = $('#heroTitle'); const textEl = $('#heroText');
    if (titleEl) titleEl.textContent = copy.title;
    if (textEl) textEl.textContent = copy.text;
    $$('#heroArt [data-art]').forEach((el) => el.classList.toggle('on', el.dataset.art === copy.art));
  };

  const renderFormats = () => {
    const el = $('#formatTabs');
    if (!el) return;
    const tabs = [
      ['all', 'Все', 'grid'], ['h2h', 'H2H', 'duel'], ['koth', 'Царь горы', 'crown'], ['leagues', 'Лиги', 'users'],
    ];
    el.innerHTML = tabs.map(([id, label, ic]) => (
      `<button class="fmt${state.format === id ? ' on' : ''}" type="button" role="tab" aria-selected="${state.format === id}" data-format="${id}">${icon(ic)}${label}</button>`
    )).join('');
  };

  const renderList = () => {
    const user = currentUser();
    let events = TOURNAMENTS.filter((t) => {
      if (state.format === 'koth') return t.kind === 'koth';
      if (state.format === 'h2h') return t.kind !== 'koth';
      return true;
    });
    if (state.sort === 'participants') {
      events = events.slice().sort((a, b) => membersFor(b, user).length - membersFor(a, user).length);
    } else if (state.sort === 'name') {
      events = events.slice().sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    } else {
      events = events.slice().sort((a, b) => a.dateStart - b.dateStart);
    }
    const summary = $('#listSummary');
    if (summary) {
      const label = state.format === 'h2h' ? 'H2H' : state.format === 'koth' ? 'Царь горы' : 'все форматы';
      summary.textContent = `${events.length} ${tournamentsWord(events.length)} · ${label}`;
    }
    const sort = $('#sortSelect');
    if (sort) sort.value = state.sort;
    const list = $('#arenaList');
    if (list) list.innerHTML = events.map((t) => cardMarkup(t, user)).join('');
    const empty = $('#arenaEmpty');
    if (empty) { empty.hidden = events.length > 0; if (!events.length) empty.innerHTML = emptyState('Турниров нет', 'В этом формате пока нет турниров.', ''); }
  };

  const renderDetail = (t) => {
    const user = currentUser();
    const detail = $('#detailView');
    if (!detail) return;
    detail.innerHTML = t.kind === 'koth' ? renderKothDetail(t, user) : renderH2HDetail(t, user);
    if (t.kind === 'koth') window.requestAnimationFrame(syncKothTableHeight);
  };

  const renderAll = () => {
    renderUserChip();
    renderHero();
    renderFormats();
    const list = $('#listView'); const detail = $('#detailView'); const league = $('#leagueView');
    if (!list || !detail || !league) return;
    if (state.format === 'leagues') {
      list.hidden = true; detail.hidden = true; league.hidden = false;
      renderLeagues();
      return;
    }
    league.hidden = true;
    const t = state.tournamentId ? TOURNAMENTS.find((x) => x.id === state.tournamentId) : null;
    if (t) {
      list.hidden = true; detail.hidden = false;
      renderDetail(t);
    } else {
      state.tournamentId = null;
      detail.hidden = true; list.hidden = false;
      renderList();
    }
  };

  /* ---------- действия ---------- */
  const setFormat = (format) => {
    if (!['all', 'h2h', 'koth', 'leagues'].includes(format) || state.format === format) return;
    state.format = format;
    state.tournamentId = null;
    state.stageIndex = 0;
    state.kothStage = 0;
    syncQuery();
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDetail = (id) => {
    const t = TOURNAMENTS.find((x) => x.id === id);
    if (!t) return;
    if (state.format === 'leagues') state.format = t.kind === 'koth' ? 'koth' : 'h2h';
    state.tournamentId = id;
    state.stageIndex = 0;
    state.kothStage = 0;
    syncQuery();
    renderAll();
    const detail = $('#detailView');
    if (detail) setTimeout(() => detail.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  };

  const backToList = () => {
    state.tournamentId = null;
    state.stageIndex = 0;
    state.kothStage = 0;
    syncQuery();
    renderAll();
    const list = $('#listView');
    if (list) setTimeout(() => list.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  };

  const createLeague = () => {
    const user = currentUser();
    if (!user) {
      pendingAction = () => { const inp = $('#leagueName'); if (inp) inp.focus(); };
      openAuthModal();
      return;
    }
    const input = $('#leagueName');
    if (!input) return;
    const name = input.value.trim();
    const setHint = (text, warn) => {
      const hint = $('#leagueHint');
      if (hint) { hint.textContent = text; hint.classList.toggle('warn', Boolean(warn)); }
    };
    if (name.length < 3 || name.length > 25) { setHint('Название должно быть от 3 до 25 символов.', true); input.focus(); return; }
    const store = readLeagues();
    if (store.leagues.some((l) => l.name.trim().toLowerCase() === name.toLowerCase())) { setHint('Лига с таким названием уже существует.', true); input.focus(); return; }
    const owned = myOwnedLeague(user);
    if (owned) { setHint(`Вы уже создали лигу «${owned.name}». Можно создать только одну.`, true); return; }
    const league = {
      id: `lg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      ownerId: user.id,
      inviteHash: Math.random().toString(36).slice(2, 10),
      members: [{ id: user.id, name: user.name }],
      createdAt: Date.now(),
    };
    store.leagues.push(league);
    writeLeagues(store);
    renderLeagues();
    toast(`Лига «${name}» создана`);
  };

  /* ---------- события ---------- */
  const onClick = async (e) => {
    const formatEl = e.target.closest('[data-format]');
    if (formatEl) { e.preventDefault(); setFormat(formatEl.dataset.format); return; }

    const detailEl = e.target.closest('[data-detail]');
    if (detailEl) { e.preventDefault(); openDetail(detailEl.dataset.detail); return; }

    const backEl = e.target.closest('[data-back]');
    if (backEl) { e.preventDefault(); backToList(); return; }

    const sortEl = e.target.closest('[data-sort]');
    if (sortEl) return;

    const joinEl = e.target.closest('[data-join]');
    if (joinEl) {
      const t = TOURNAMENTS.find((x) => x.id === joinEl.dataset.join);
      if (t) openConfirm(t, 'join');
      return;
    }
    const leaveEl = e.target.closest('[data-leave]');
    if (leaveEl) {
      const t = TOURNAMENTS.find((x) => x.id === leaveEl.dataset.leave);
      if (t) openConfirm(t, 'leave');
      return;
    }

    const confirmEl = e.target.closest('[data-confirm]');
    if (confirmEl) {
      e.preventDefault();
      const t = TOURNAMENTS.find((x) => x.id === confirmEl.dataset.id);
      if (!t) return;
      const join = confirmEl.dataset.confirm === 'join';
      setJoined(t, join);
      closeModal();
      if (join) {
        if (state.format === 'leagues') state.format = t.kind === 'koth' ? 'koth' : 'h2h';
        state.tournamentId = t.id; state.stageIndex = 0; state.kothStage = 0;
      }
      syncQuery();
      renderAll();
      toast(join ? `Вы зарегистрированы в «${t.name}»` : `Вы покинули «${t.name}»`);
      if (join) {
        const detail = $('#detailView');
        if (detail) setTimeout(() => detail.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
      }
      return;
    }

    const authEl = e.target.closest('[data-auth]');
    if (authEl) { e.preventDefault(); openLoginForm(authEl.dataset.auth); return; }

    const logoutEl = e.target.closest('[data-logout]');
    if (logoutEl) {
      e.preventDefault();
      setUser(null);
      renderAll();
      syncQuery();
      toast('Вы вышли из профиля');
      return;
    }

    const closeEl = e.target.closest('[data-close]');
    if (closeEl) { e.preventDefault(); closeModal(); return; }

    const kothEl = e.target.closest('[data-koth-stage]');
    if (kothEl) {
      state.kothStage = Number(kothEl.dataset.kothStage) || 0;
      const t = state.tournamentId ? TOURNAMENTS.find((x) => x.id === state.tournamentId) : null;
      if (t) { syncQuery(); renderDetail(t); }
      return;
    }

    const matchEl = e.target.closest('[data-match-more]');
    if (matchEl) {
      e.preventDefault();
      const item = matchEl.closest('.match-item');
      if (!item) return;
      if (item.classList.contains('is-open')) {
        item.classList.remove('is-open');
        const detail = item.querySelector('.match-detail');
        if (detail) detail.remove();
        matchEl.setAttribute('aria-expanded', 'false');
        matchEl.innerHTML = `${icon('info')} Подробнее`;
        return;
      }
      const m = state.matchIndex.get(matchEl.dataset.matchMore);
      const t = state.tournamentId ? TOURNAMENTS.find((x) => x.id === state.tournamentId) : null;
      if (!m || !t) return;
      document.querySelectorAll('.match-item.is-open').forEach((other) => {
        other.classList.remove('is-open');
        const d = other.querySelector('.match-detail');
        if (d) d.remove();
        const b = other.querySelector('[data-match-more]');
        if (b) { b.setAttribute('aria-expanded', 'false'); b.innerHTML = `${icon('info')} Подробнее`; }
      });
      const div = document.createElement('div');
      div.innerHTML = matchDetailMarkup(m, t);
      if (!div.firstElementChild) return;
      item.appendChild(div.firstElementChild);
      item.classList.add('is-open');
      matchEl.setAttribute('aria-expanded', 'true');
      matchEl.innerHTML = `${icon('info')} Скрыть`;
      return;
    }

    const leagueInviteEl = e.target.closest('[data-league-invite]');
    if (leagueInviteEl) {
      const league = readLeagues().leagues.find((l) => l.id === leagueInviteEl.dataset.leagueInvite);
      if (league) openLeagueInvite(league);
      return;
    }
    const leagueCopyEl = e.target.closest('[data-league-copy]');
    if (leagueCopyEl) {
      e.preventDefault();
      const ok = await copyText(lastInviteLink);
      toast(ok ? 'Ссылка скопирована' : 'Не удалось скопировать — выделите ссылку вручную');
      return;
    }
    const leagueOpenEl = e.target.closest('[data-league-open]');
    if (leagueOpenEl) {
      const league = readLeagues().leagues.find((l) => l.id === leagueOpenEl.dataset.leagueOpen);
      if (league) openLeagueDetail(league);
      return;
    }
    const leagueDeleteEl = e.target.closest('[data-league-delete]');
    if (leagueDeleteEl) {
      const league = readLeagues().leagues.find((l) => l.id === leagueDeleteEl.dataset.leagueDelete);
      if (league) openLeagueConfirm(league, 'delete');
      return;
    }
    const leagueLeaveEl = e.target.closest('[data-league-leave]');
    if (leagueLeaveEl) {
      const league = readLeagues().leagues.find((l) => l.id === leagueLeaveEl.dataset.leagueLeave);
      if (league) openLeagueConfirm(league, 'leave');
      return;
    }
    const leagueConfirmEl = e.target.closest('[data-confirm-league]');
    if (leagueConfirmEl) {
      e.preventDefault();
      const store = readLeagues();
      const league = store.leagues.find((l) => l.id === leagueConfirmEl.dataset.id);
      const user = currentUser();
      if (!league || !user) return;
      if (leagueConfirmEl.dataset.confirmLeague === 'delete') {
        store.leagues = store.leagues.filter((l) => l.id !== league.id);
        writeLeagues(store);
        closeModal();
        renderAll();
        toast('Лига удалена');
        return;
      }
      league.members = (league.members || []).filter((m) => m.id !== user.id);
      writeLeagues(store);
      closeModal();
      renderAll();
      toast('Вы вышли из лиги');
      return;
    }
    const inviteAcceptEl = e.target.closest('[data-invite-accept]');
    if (inviteAcceptEl) {
      e.preventDefault();
      const user = currentUser();
      if (!user) return;
      const store = readLeagues();
      const league = store.leagues.find((l) => l.inviteHash === inviteAcceptEl.dataset.inviteAccept);
      if (league && !(league.members || []).some((m) => m.id === user.id)) {
        league.members = league.members || [];
        league.members.push({ id: user.id, name: user.name });
        writeLeagues(store);
      }
      closeModal();
      clearLeagueQuery();
      state.format = 'leagues';
      state.tournamentId = null;
      syncQuery();
      renderAll();
      toast('Вы присоединились к лиге');
      return;
    }
    const inviteDeclineEl = e.target.closest('[data-invite-decline]');
    if (inviteDeclineEl) {
      e.preventDefault();
      closeModal();
      clearLeagueQuery();
      syncQuery();
      toast('Приглашение отклонено');
      return;
    }
  };

  const onChange = (e) => {
    if (e.target.id === 'sortSelect') {
      state.sort = e.target.value;
      renderList();
      return;
    }
    if (e.target.matches('[data-stage-select]')) {
      state.stageIndex = Number(e.target.value) || 0;
      const t = state.tournamentId ? TOURNAMENTS.find((x) => x.id === state.tournamentId) : null;
      if (t) renderDetail(t);
    }
  };

  const onSubmit = (e) => {
    if (e.target.id === 'loginForm') {
      e.preventDefault();
      const input = $('#loginName');
      const name = input ? input.value.trim() : '';
      if (name.length < 2) { toast('Введите имя (минимум 2 символа)'); if (input) input.focus(); return; }
      const user = { id: userId(name), name };
      setUser(user);
      const fn = pendingAction;
      pendingAction = null;
      closeModal();
      renderAll();
      syncQuery();
      toast(`Вы вошли как ${name}`);
      if (fn) fn();
      return;
    }
    if (e.target.id === 'leagueForm') {
      e.preventDefault();
      createLeague();
    }
  };

  /* ---------- телефонный предпросмотр (?device=phone) — как в каталоге QJL ---------- */
  const initPhonePreview = () => {
    if (params.get('device') !== 'phone' || params.get('embed') === '1') return;
    const frameUrl = new URL(window.location.href);
    frameUrl.searchParams.delete('device');
    frameUrl.searchParams.set('embed', '1');
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete('device');
    cleanUrl.searchParams.delete('embed');
    const frame = document.createElement('div');
    frame.className = 'phone-preview';
    frame.innerHTML = `<div class="phone-preview__bar">
        <div class="phone-preview__copy"><b>${icon('crown')} ФНЛ Fantasy · телефон</b><span>390 × 844 · «Арена» в режиме предпросмотра</span></div>
        <div class="phone-preview__actions">
          <a class="btn ghost small" href="${esc(cleanUrl.href)}">Открыть без рамки</a>
          <a class="btn primary small" href="${esc(cleanUrl.href)}" data-close-phone>Закрыть</a>
        </div>
      </div>
      <div class="phone-preview__stage"><iframe src="${esc(frameUrl.href)}" title="ФНЛ Fantasy — телефонный предпросмотр"></iframe></div>`;
    document.body.appendChild(frame);
    document.body.classList.add('has-phone-preview');
  };

  /* ---------- старт ---------- */
  const init = () => {
    if (state.tournamentId && !TOURNAMENTS.some((t) => t.id === state.tournamentId)) state.tournamentId = null;
    if (state.tournamentId && state.format === 'leagues') state.format = 'all';
    const sort = $('#sortSelect');
    if (sort) sort.value = state.sort;
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('submit', onSubmit);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
    window.addEventListener('resize', syncKothAfterRender);
    renderAll();
    initPhonePreview();
    if (pendingInviteHash) setTimeout(() => handleInviteByHash(pendingInviteHash), 60);
    if (location.hash === '#matches') {
      setTimeout(() => {
        const matches = $('#matches');
        if (matches) matches.scrollIntoView({ block: 'start' });
      }, 100);
    } else if (state.tournamentId) {
      setTimeout(() => {
        const detail = $('#detailView');
        if (detail) detail.scrollIntoView({ block: 'start' });
      }, 80);
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

