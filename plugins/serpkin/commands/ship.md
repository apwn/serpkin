---
description: Submit the current Serpkin mission, check the preview and verify it
argument-hint: "<preview-url> [mission-id]"
---

Use the serpkin-seo skill to ship the mission you just implemented (mission id from the arguments, otherwise the one in progress from `serpkin_next_mission`). Arguments: $ARGUMENTS

1. Run `npx -y --registry=https://registry.npmjs.org serpkin@0.2.25 check <preview-url>`. If it exits 1, fix the regressions, push and run it again. A site without previews passes its local production build instead (for example `http://localhost:3000`): that is a pre-deploy check, not verification, so skip step 3 and verify in production after I deploy.
2. Call `serpkin_submit_result` with the PR URL, the preview URL (no previews: `deployment_url` once deployed), a short summary of the tests you ran and `files_changed` when you know it. The answer is short; pass `view: "full"` only if you need the whole mission.
3. Call `serpkin_verify_mission`: `environment: "preview"` with the preview_url for technical missions, `environment: "evidence"` for content, link and research missions once the change is live (evidence reads the live site; before the deploy it comes back incomplete, "waiting for the deploy", which is not a failure).
4. Report the verification status and tier. For a speed mission, `serpkin_lab_check` (free) shows the page's lab numbers; say they are lab data. After I deploy, verify with `environment: "production"` (Serpkin does this by itself if deploy checks are on in Settings → Automation). Don't merge or deploy.

If no preview URL was given, ask for it.
