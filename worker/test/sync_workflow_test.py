from pathlib import Path
import unittest


WORKFLOW_PATH = (
    Path(__file__).resolve().parents[2]
    / ".github"
    / "workflows"
    / "sync-control-api.yml"
)
DAILY_SUITE_WORKFLOW_ID = 418322987


class SyncWorkflowRoutingTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.workflow = WORKFLOW_PATH.read_text(encoding="utf-8")

    def test_daily_suite_detection_uses_stable_workflow_id(self):
        marker = f"github.event.workflow_run.workflow_id == {DAILY_SUITE_WORKFLOW_ID}"
        self.assertGreaterEqual(self.workflow.count(marker), 3)
        self.assertNotIn(
            "github.event.workflow_run.name == 'Pet traffic daily automation suite'",
            self.workflow,
        )
        self.assertNotIn(
            "github.event.workflow_run.name != 'Pet traffic daily automation suite'",
            self.workflow,
        )

    def test_dynamic_schedule_run_name_is_normalized_for_event_builder(self):
        self.assertIn("run-name:", self.workflow)
        self.assertIn("github.event.workflow_run.workflow_id == 418322987 && 'Pet traffic daily automation suite'", self.workflow)
        self.assertIn("github.event_name == 'pull_request' && format('Validate snapshot sync PR #{0}', github.event.pull_request.number)", self.workflow)
        expected = (
            "github.event.workflow_run.workflow_id == "
            f"{DAILY_SUITE_WORKFLOW_ID} && 'Pet traffic daily automation suite'"
        )
        self.assertIn(expected, self.workflow)

    def test_manual_daily_suite_requires_exact_owner_bridge_verification(self):
        self.assertIn("Owner-approved fallback", self.workflow)
        self.assertIn("github.rest.issues.getComment", self.workflow)
        self.assertIn('String(comment.body || "").trim() === "/pettraffic-run-daily-suite"', self.workflow)
        self.assertIn("bridge.workflow_id === 418997808", self.workflow)
        self.assertIn('bridge.actor?.login === "Pershore"', self.workflow)
        self.assertIn("owner_approved_fallback", self.workflow)
        self.assertIn("owner_bridge_fallback", self.workflow)

    def test_owner_comment_lookup_has_only_read_issues_permission(self):
        self.assertEqual(self.workflow.count("issues: read"), 2)
        self.assertIn("actions: read", self.workflow)
        self.assertIn("id-token: write", self.workflow)

    def test_other_workflow_events_keep_their_own_artifact_mapping(self):
        self.assertIn(
            "github.event.workflow_run.name == 'Pet traffic analytics snapshot'",
            self.workflow,
        )
        self.assertIn(
            "github.event.workflow_run.name == 'Pet traffic daily topic radar'",
            self.workflow,
        )



    def test_control_center_owner_bridge_sync_is_tied_to_scheduled_d1_source(self):
        self.assertIn("github.event.workflow_run.id", self.workflow)
        self.assertIn('String(comment.body || "").trim() === "/pettraffic-run-control-center"', self.workflow)
        self.assertIn('daily.event === "schedule"', self.workflow)
        self.assertIn('dailySync.event === "workflow_run"', self.workflow)
        self.assertIn("validDailySyncJob", self.workflow)
        self.assertIn('job.name === "sync" && job.conclusion === "success"', self.workflow)
        self.assertIn('"Sync Pet traffic daily automation suite snapshot #" + dailyRunId', self.workflow)

if __name__ == "__main__":
    unittest.main()
