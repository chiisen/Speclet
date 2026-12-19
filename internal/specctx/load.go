package specctx

import (
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"time"

	"github.com/chiisen/speclet/internal/change"
	"github.com/chiisen/speclet/internal/i18n"
	"github.com/chiisen/speclet/internal/specdoc"
)

type Bundle struct {
	ConstraintsPath string       `json:"constraintsPath,omitempty"`
	Capabilities    []Capability `json:"capabilities"`
	Changes         []Change     `json:"changes"`
	Archive         []Archived   `json:"archive"`
}

type Capability struct {
	Name         string   `json:"name"`
	SpecPath     string   `json:"specPath"`
	Requirements []string `json:"requirements"`
}

type Change struct {
	Name         string        `json:"name"`
	Done         int           `json:"done"`
	Total        int           `json:"total"`
	ProposalPath string        `json:"proposalPath"`
	Requirements []Requirement `json:"requirements"`
}

type Requirement struct {
	Capability string `json:"capability"`
	Operation  string `json:"operation"`
	Name       string `json:"name"`
}

type Archived struct {
	Name string `json:"name"`
	Date string `json:"date"`
	Path string `json:"path"`
}

var archiveNamePattern = regexp.MustCompile(`^(\d{4}-\d{2}-\d{2})-(.+)$`)

// Load reads the specification index for one Speclet root. It does not create or modify files.
func Load(specletRoot string) (Bundle, error) {
	bundle := Bundle{Capabilities: []Capability{}, Changes: []Change{}, Archive: []Archived{}}
	capabilities, err := loadCapabilities(specletRoot)
	if err != nil {
		return Bundle{}, err
	}
	bundle.Capabilities = capabilities
	changes, err := loadChanges(specletRoot)
	if err != nil {
		return Bundle{}, err
	}
	bundle.Changes = changes
	archived, err := loadArchive(specletRoot)
	if err != nil {
		return Bundle{}, err
	}
	bundle.Archive = archived
	info, err := os.Lstat(filepath.Join(specletRoot, "constraints.md"))
	if err != nil && !os.IsNotExist(err) {
		return Bundle{}, err
	}
	if err == nil && info.Mode().IsRegular() {
		bundle.ConstraintsPath = "speclet/constraints.md"
	}
	return bundle, nil
}

func loadCapabilities(specletRoot string) ([]Capability, error) {
	specsDir := filepath.Join(specletRoot, "specs")
	entries, err := os.ReadDir(specsDir)
	if err != nil {
		return nil, i18n.Errorf("read capabilities: %w", err)
	}
	capabilities := make([]Capability, 0)
	for _, entry := range entries {
		path := filepath.Join(specsDir, entry.Name())
		info, err := os.Lstat(path)
		if err != nil {
			return nil, i18n.Errorf("inspect capability %q: %w", entry.Name(), err)
		}
		if info.Mode()&os.ModeSymlink != 0 {
			return nil, i18n.Errorf("symbolic links are not supported: %s", path)
		}
		if !info.IsDir() {
			continue
		}
		specPath := filepath.Join(path, "spec.md")
		specInfo, err := os.Lstat(specPath)
		if err != nil {
			if os.IsNotExist(err) {
				return nil, i18n.Errorf("capability %q is missing spec.md", entry.Name())
			}
			return nil, i18n.Errorf("inspect capability %q: %w", entry.Name(), err)
		}
		if specInfo.Mode()&os.ModeSymlink != 0 || !specInfo.Mode().IsRegular() {
			return nil, i18n.Errorf("formal spec target is not a regular file: %s", specPath)
		}
		source, err := os.ReadFile(specPath)
		if err != nil {
			return nil, i18n.Errorf("read formal spec %s: %w", specPath, err)
		}
		document, err := specdoc.ParseSpec(source)
		if err != nil {
			return nil, i18n.Errorf("validate formal spec %s: %w", specPath, err)
		}
		names := make([]string, 0, len(document.Requirements))
		for _, requirement := range document.Requirements {
			names = append(names, requirement.Name)
		}
		capabilities = append(capabilities, Capability{
			Name:         entry.Name(),
			SpecPath:     "speclet/specs/" + entry.Name() + "/spec.md",
			Requirements: names,
		})
	}
	sort.Slice(capabilities, func(i, j int) bool { return capabilities[i].Name < capabilities[j].Name })
	return capabilities, nil
}

func loadChanges(specletRoot string) ([]Change, error) {
	summaries, err := change.List(specletRoot)
	if err != nil {
		return nil, err
	}
	changes := make([]Change, 0, len(summaries))
	for _, summary := range summaries {
		detail, err := change.Read(specletRoot, summary.Name)
		if err != nil {
			return nil, err
		}
		requirements := make([]Requirement, 0)
		for _, deltaPath := range detail.DeltaPaths {
			capability, err := deltaCapability(filepath.Join(specletRoot, "changes", summary.Name), deltaPath)
			if err != nil {
				return nil, err
			}
			source, err := os.ReadFile(deltaPath)
			if err != nil {
				return nil, i18n.Errorf("read delta %s: %w", deltaPath, err)
			}
			operations, err := specdoc.ParseDelta(source)
			if err != nil {
				return nil, i18n.Errorf("validate delta %s: %w", deltaPath, err)
			}
			for _, operation := range operations {
				name, err := operationName(operation.Kind)
				if err != nil {
					return nil, err
				}
				requirements = append(requirements, Requirement{Capability: capability, Operation: name, Name: operation.Name})
			}
		}
		changes = append(changes, Change{
			Name:         summary.Name,
			Done:         summary.Done,
			Total:        summary.Total,
			ProposalPath: "speclet/changes/" + summary.Name + "/proposal.md",
			Requirements: requirements,
		})
	}
	return changes, nil
}

func deltaCapability(changeDir, deltaPath string) (string, error) {
	relative, err := filepath.Rel(filepath.Join(changeDir, "specs"), deltaPath)
	if err != nil || filepath.IsAbs(relative) || filepath.Clean(relative) != relative || strings.HasPrefix(relative, ".."+string(filepath.Separator)) {
		return "", i18n.Errorf("delta path escapes change directory: %s", deltaPath)
	}
	parts := strings.Split(filepath.ToSlash(relative), "/")
	if len(parts) != 2 || parts[1] != "spec.md" || parts[0] == "" || parts[0] == "." || parts[0] == ".." {
		return "", i18n.Errorf("delta path must be specs/<capability>/spec.md: %s", relative)
	}
	return parts[0], nil
}

func operationName(kind specdoc.OperationKind) (string, error) {
	switch kind {
	case specdoc.Added:
		return "ADDED", nil
	case specdoc.Modified:
		return "MODIFIED", nil
	case specdoc.Removed:
		return "REMOVED", nil
	default:
		return "", i18n.Errorf("unknown delta operation")
	}
}

func loadArchive(specletRoot string) ([]Archived, error) {
	archiveDir := filepath.Join(specletRoot, "changes", "archive")
	entries, err := os.ReadDir(archiveDir)
	if err != nil {
		return nil, i18n.Errorf("read archive: %w", err)
	}
	names := make([]string, 0)
	for _, entry := range entries {
		if strings.HasPrefix(entry.Name(), ".") {
			continue
		}
		path := filepath.Join(archiveDir, entry.Name())
		info, err := os.Lstat(path)
		if err != nil {
			return nil, i18n.Errorf("inspect archive directory %q: %w", entry.Name(), err)
		}
		if info.Mode()&os.ModeSymlink != 0 {
			return nil, i18n.Errorf("symbolic links are not supported: %s", path)
		}
		if !info.IsDir() {
			continue
		}
		match := archiveNamePattern.FindStringSubmatch(entry.Name())
		if match == nil {
			return nil, i18n.Errorf("archive directory %q does not match YYYY-MM-DD-name", entry.Name())
		}
		if _, err := time.Parse("2006-01-02", match[1]); err != nil {
			return nil, i18n.Errorf("archive directory %q does not match YYYY-MM-DD-name", entry.Name())
		}
		names = append(names, entry.Name())
	}
	sort.Slice(names, func(i, j int) bool { return names[i] > names[j] })
	if len(names) > 10 {
		names = names[:10]
	}
	archived := make([]Archived, 0, len(names))
	for _, name := range names {
		match := archiveNamePattern.FindStringSubmatch(name)
		archived = append(archived, Archived{
			Date: match[1],
			Name: match[2],
			Path: "speclet/changes/archive/" + name,
		})
	}
	return archived, nil
}
