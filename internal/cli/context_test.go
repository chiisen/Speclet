package cli

import (
	"bytes"
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/chiisen/speclet/internal/project"
)

func TestRunContextJSONIndexesProjectWithoutBodies(t *testing.T) {
	root := t.TempDir()
	isolateUserConfig(t)
	if code, _, stderr := runAt(root, "init"); code != 0 {
		t.Fatalf("init: %s", stderr)
	}
	writeSpec(t, root, "billing", "## Requirement: Invoice\nSend it.\n")
	writeSpec(t, root, "payments", "## Requirement: Customer can pay\nUNIQUE-BODY\n### Scenario: Paid\n- **THEN** UNIQUE-SCENARIO\n\n```markdown\n## Requirement: Fenced\n```\n\n## Requirement: Refund\nKeep.\n")
	writeChange(t, root, "zebra", "- [ ] T001 later\n", "")
	writeChange(t, root, "alpha", "- [x] T001 done\n- [ ] T002 pending\n", "## ADDED\n### Requirement: Customer can pay\nUNIQUE-BODY\n#### Scenario: Paid\n- **THEN** UNIQUE-SCENARIO\n## MODIFIED\n### Requirement: Existing\nUpdated.\n")
	if err := os.WriteFile(filepath.Join(root, "speclet", "changes", "alpha", "proposal.md"), []byte("UNIQUE-PROPOSAL\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	archiveName := "2026-05-01-context-bundle"
	if err := os.Mkdir(filepath.Join(root, "speclet", "changes", "archive", archiveName), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.Mkdir(filepath.Join(root, "speclet", "changes", "archive", ".speclet-create-temp"), 0o755); err != nil {
		t.Fatal(err)
	}
	before := snapshotTree(t, filepath.Join(root, "speclet"))
	if err := os.Mkdir(filepath.Join(root, "nested"), 0o755); err != nil {
		t.Fatal(err)
	}

	var stdout, stderr bytes.Buffer
	code := Run([]string{"context", "--json"}, &stdout, &stderr, filepath.Join(root, "nested"))
	if code != 0 || stderr.Len() != 0 {
		t.Fatalf("context --json: code=%d stdout=%q stderr=%q", code, stdout.String(), stderr.String())
	}
	if strings.Contains(stdout.String(), "UNIQUE-BODY") || strings.Contains(stdout.String(), "UNIQUE-SCENARIO") || strings.Contains(stdout.String(), "UNIQUE-PROPOSAL") || strings.Contains(stdout.String(), "Fenced") {
		t.Fatalf("context JSON included specification or proposal text: %s", stdout.String())
	}
	var got contextJSON
	if err := json.Unmarshal(stdout.Bytes(), &got); err != nil {
		t.Fatalf("unmarshal %q: %v", stdout.String(), err)
	}
	want := contextJSON{
		Capabilities: []capabilityJSON{
			{Name: "billing", SpecPath: "speclet/specs/billing/spec.md", Requirements: []string{"Invoice"}},
			{Name: "payments", SpecPath: "speclet/specs/payments/spec.md", Requirements: []string{"Customer can pay", "Refund"}},
		},
		Changes: []changeJSON{
			{Name: "alpha", Done: 1, Total: 2, ProposalPath: "speclet/changes/alpha/proposal.md", Requirements: []deltaJSON{
				{Capability: "payments", Operation: "ADDED", Name: "Customer can pay"},
				{Capability: "payments", Operation: "MODIFIED", Name: "Existing"},
			}},
			{Name: "zebra", Done: 0, Total: 1, ProposalPath: "speclet/changes/zebra/proposal.md", Requirements: []deltaJSON{}},
		},
		Archive: []archiveJSON{{Name: "context-bundle", Date: "2026-05-01", Path: "speclet/changes/archive/" + archiveName}},
	}
	if got.String() != want.String() {
		t.Fatalf("context JSON = %#v, want %#v", got, want)
	}
	if after := snapshotTree(t, filepath.Join(root, "speclet")); after != before {
		t.Fatalf("context modified project files\nbefore:\n%s\nafter:\n%s", before, after)
	}
}

func TestRunContextOptionalConstraints(t *testing.T) {
	root := t.TempDir()
	isolateUserConfig(t)
	if code, _, stderr := runAt(root, "init"); code != 0 {
		t.Fatalf("init: %s", stderr)
	}
	path := filepath.Join(root, "speclet", "constraints.md")
	if err := os.WriteFile(path, []byte("PRIVATE-BODY"), 0o644); err != nil {
		t.Fatal(err)
	}
	code, stdout, stderr := runAt(root, "context", "--json")
	var index struct{ ConstraintsPath string }
	if code != 0 || json.Unmarshal([]byte(stdout), &index) != nil || index.ConstraintsPath != "speclet/constraints.md" || strings.Contains(stdout, "PRIVATE-BODY") {
		t.Fatalf("constraints: %q %s", stdout, stderr)
	}
	if err := os.Remove(path); err != nil {
		t.Fatal(err)
	}
	if err := os.Mkdir(path, 0o755); err != nil {
		t.Fatal(err)
	}
	if code, stdout, stderr := runAt(root, "context", "--json"); code != 0 || strings.Contains(stdout, "constraintsPath") {
		t.Fatalf("directory: %q %s", stdout, stderr)
	}
}

func TestRunContextJSONEmptyProject(t *testing.T) {
	root := t.TempDir()
	isolateUserConfig(t)
	if code, _, stderr := runAt(root, "init"); code != 0 {
		t.Fatalf("init: %s", stderr)
	}
	code, stdout, stderr := runAt(root, "context", "--json")
	if code != 0 || stderr != "" || stdout != "{\"capabilities\":[],\"changes\":[],\"archive\":[]}\n" {
		t.Fatalf("empty context: code=%d stdout=%q stderr=%q", code, stdout, stderr)
	}
}

func TestRunContextHumanOutputListsIndex(t *testing.T) {
	root := t.TempDir()
	isolateUserConfig(t)
	if code, _, stderr := runAt(root, "init"); code != 0 {
		t.Fatalf("init: %s", stderr)
	}
	writeSpec(t, root, "payments", "## Requirement: Customer can pay\nUNIQUE-BODY\n")
	code, stdout, stderr := runAt(root, "context")
	if code != 0 || stderr != "" {
		t.Fatalf("context: code=%d stdout=%q stderr=%q", code, stdout, stderr)
	}
	if strings.Contains(stdout, "{") || strings.Contains(stdout, "UNIQUE-BODY") {
		t.Fatalf("human context output = %q", stdout)
	}
	for _, expected := range []string{"Capabilities:", "payments", "speclet/specs/payments/spec.md", "Customer can pay", "Changes:", "none", "Archive:", "none"} {
		if !strings.Contains(stdout, expected) {
			t.Fatalf("human context output missing %q: %q", expected, stdout)
		}
	}
}

func TestRunContextRejectsInvalidDataAndArguments(t *testing.T) {
	isolateUserConfig(t)
	code, stdout, stderr := runAt(t.TempDir(), "context", "--json")
	if code == 0 || stdout != "" || stderr == "" {
		t.Fatalf("missing project: code=%d stdout=%q stderr=%q", code, stdout, stderr)
	}

	root := t.TempDir()
	if code, _, stderr := runAt(root, "init"); code != 0 {
		t.Fatalf("init: %s", stderr)
	}
	for _, args := range [][]string{{"context", "--json", "extra"}, {"context", "--names-only"}, {"context", "payments"}} {
		code, stdout, stderr := runAt(root, args...)
		if code == 0 || stdout != "" || !strings.Contains(stderr, "speclet context [--json]") {
			t.Fatalf("Run(%v): code=%d stdout=%q stderr=%q", args, code, stdout, stderr)
		}
	}

	writeChange(t, root, "broken", "- [x] T001 done\n", "## BROKEN\n### Requirement: New\nText\n")
	code, stdout, stderr = runAt(root, "context", "--json")
	if code == 0 || stdout != "" || stderr == "" {
		t.Fatalf("invalid delta: code=%d stdout=%q stderr=%q", code, stdout, stderr)
	}
	if err := os.RemoveAll(filepath.Join(root, "speclet", "changes", "broken")); err != nil {
		t.Fatal(err)
	}

	if err := os.Mkdir(filepath.Join(root, "speclet", "changes", "archive", "scratch"), 0o755); err != nil {
		t.Fatal(err)
	}
	code, stdout, stderr = runAt(root, "context", "--json")
	if code == 0 || stdout != "" || !strings.Contains(stderr, "scratch") {
		t.Fatalf("unrecognized archive: code=%d stdout=%q stderr=%q", code, stdout, stderr)
	}
	if err := os.RemoveAll(filepath.Join(root, "speclet", "changes", "archive", "scratch")); err != nil {
		t.Fatal(err)
	}

	if err := os.Mkdir(filepath.Join(root, "speclet", "specs", "payments"), 0o755); err != nil {
		t.Fatal(err)
	}
	code, stdout, stderr = runAt(root, "context", "--json")
	if code == 0 || stdout != "" || !strings.Contains(stderr, "payments") {
		t.Fatalf("missing spec.md: code=%d stdout=%q stderr=%q", code, stdout, stderr)
	}
}

func TestRunContextKeepsTenNewestArchivesAndIgnoresWriteLock(t *testing.T) {
	root := t.TempDir()
	isolateUserConfig(t)
	if code, _, stderr := runAt(root, "init"); code != 0 {
		t.Fatalf("init: %s", stderr)
	}
	dates := []string{
		"2026-11-01-old",
		"2026-11-02-two",
		"2026-11-03-three",
		"2026-11-04-four",
		"2026-11-05-five",
		"2026-11-06-six",
		"2026-11-07-seven",
		"2026-11-08-eight",
		"2026-11-09-nine",
		"2026-11-10-ten",
		"2026-11-20-context-bundle",
	}
	for _, name := range dates {
		if err := os.Mkdir(filepath.Join(root, "speclet", "changes", "archive", name), 0o755); err != nil {
			t.Fatal(err)
		}
	}
	specletRoot := filepath.Join(root, "speclet")
	release, err := project.AcquireWriteLock(specletRoot)
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = release() }()

	code, stdout, stderr := runAt(root, "context", "--json")
	if code != 0 || stderr != "" {
		t.Fatalf("locked context: code=%d stdout=%q stderr=%q", code, stdout, stderr)
	}
	var got contextJSON
	if err := json.Unmarshal([]byte(stdout), &got); err != nil {
		t.Fatal(err)
	}
	if len(got.Archive) != 10 || got.Archive[0].Name != "context-bundle" || got.Archive[0].Date != "2026-11-20" {
		t.Fatalf("archive window = %#v", got.Archive)
	}
	for _, entry := range got.Archive {
		if entry.Name == "old" {
			t.Fatalf("oldest archive was included: %#v", got.Archive)
		}
	}
	if _, err := os.Lstat(filepath.Join(specletRoot, ".operation.lock")); err != nil {
		t.Fatalf("context removed the write lock: %v", err)
	}
}

func TestRunHelpDocumentsContext(t *testing.T) {
	isolateUserConfig(t)
	code, stdout, stderr := runAt(t.TempDir(), "help")
	if code != 0 || stderr != "" || !strings.Contains(stdout, "speclet context [--json]") {
		t.Fatalf("help: code=%d stdout=%q stderr=%q", code, stdout, stderr)
	}
}

type contextJSON struct {
	Capabilities []capabilityJSON `json:"capabilities"`
	Changes      []changeJSON     `json:"changes"`
	Archive      []archiveJSON    `json:"archive"`
}

type capabilityJSON struct {
	Name         string   `json:"name"`
	SpecPath     string   `json:"specPath"`
	Requirements []string `json:"requirements"`
}

type changeJSON struct {
	Name         string      `json:"name"`
	Done         int         `json:"done"`
	Total        int         `json:"total"`
	ProposalPath string      `json:"proposalPath"`
	Requirements []deltaJSON `json:"requirements"`
}

type deltaJSON struct {
	Capability string `json:"capability"`
	Operation  string `json:"operation"`
	Name       string `json:"name"`
}

type archiveJSON struct {
	Name string `json:"name"`
	Date string `json:"date"`
	Path string `json:"path"`
}

func (c contextJSON) String() string {
	data, err := json.Marshal(c)
	if err != nil {
		return err.Error()
	}
	return string(data)
}

func isolateUserConfig(t *testing.T) {
	t.Helper()
	dir := t.TempDir()
	t.Setenv("HOME", dir)
	t.Setenv("APPDATA", dir)
	t.Setenv("XDG_CONFIG_HOME", dir)
}

func runAt(cwd string, args ...string) (int, string, string) {
	var stdout, stderr bytes.Buffer
	code := Run(args, &stdout, &stderr, cwd)
	return code, stdout.String(), stderr.String()
}

func writeSpec(t *testing.T, root, capability, body string) {
	t.Helper()
	dir := filepath.Join(root, "speclet", "specs", capability)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "spec.md"), []byte(body), 0o644); err != nil {
		t.Fatal(err)
	}
}

func writeChange(t *testing.T, root, name, tasks, delta string) {
	t.Helper()
	dir := filepath.Join(root, "speclet", "changes", name)
	if err := os.MkdirAll(filepath.Join(dir, "specs", "payments"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "proposal.md"), []byte("# Change: "+name+"\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "tasks.md"), []byte(tasks), 0o644); err != nil {
		t.Fatal(err)
	}
	if delta != "" {
		if err := os.WriteFile(filepath.Join(dir, "specs", "payments", "spec.md"), []byte(delta), 0o644); err != nil {
			t.Fatal(err)
		}
	}
}

func snapshotTree(t *testing.T, root string) string {
	t.Helper()
	var builder strings.Builder
	err := filepath.WalkDir(root, func(path string, entry os.DirEntry, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		rel, err := filepath.Rel(root, path)
		if err != nil {
			return err
		}
		builder.WriteString(rel)
		builder.WriteByte('\n')
		if entry.Type().IsRegular() {
			contents, err := os.ReadFile(path)
			if err != nil {
				return err
			}
			builder.Write(contents)
			builder.WriteByte('\n')
		}
		return nil
	})
	if err != nil {
		t.Fatal(err)
	}
	return builder.String()
}
