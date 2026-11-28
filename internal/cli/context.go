package cli

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"

	"github.com/chiisen/speclet/internal/i18n"
	"github.com/chiisen/speclet/internal/project"
	"github.com/chiisen/speclet/internal/specctx"
)

func runContext(args []string, stdout, stderr io.Writer, cwd, locale string) int {
	jsonOutput := false
	switch len(args) {
	case 0:
	case 1:
		if args[0] != "--json" {
			return fail(stderr, locale, "usage: speclet context [--json]")
		}
		jsonOutput = true
	default:
		return fail(stderr, locale, "usage: speclet context [--json]")
	}
	root, err := project.FindRoot(cwd)
	if err != nil {
		return failError(stderr, locale, err)
	}
	bundle, err := specctx.Load(root)
	if err != nil {
		return failError(stderr, locale, i18n.Errorf("read context: %w", err))
	}
	if jsonOutput {
		var encoded bytes.Buffer
		encoder := json.NewEncoder(&encoded)
		encoder.SetEscapeHTML(false)
		if err := encoder.Encode(bundle); err != nil {
			return failError(stderr, locale, i18n.Errorf("write context JSON: %w", err))
		}
		_, _ = stdout.Write(encoded.Bytes())
		return 0
	}
	writeContext(stdout, locale, bundle)
	return 0
}

func writeContext(stdout io.Writer, locale string, bundle specctx.Bundle) {
	_, _ = fmt.Fprintln(stdout, i18n.Text(locale, "Capabilities:"))
	if len(bundle.Capabilities) == 0 {
		_, _ = fmt.Fprintln(stdout, i18n.Text(locale, "none"))
	}
	for _, capability := range bundle.Capabilities {
		_, _ = fmt.Fprintf(stdout, "%s %s\n", capability.Name, capability.SpecPath)
		for _, name := range capability.Requirements {
			_, _ = fmt.Fprintf(stdout, "  %s\n", name)
		}
	}
	_, _ = fmt.Fprintln(stdout, i18n.Text(locale, "Changes:"))
	if len(bundle.Changes) == 0 {
		_, _ = fmt.Fprintln(stdout, i18n.Text(locale, "none"))
	}
	for _, change := range bundle.Changes {
		_, _ = fmt.Fprintln(stdout, i18n.Text(locale, "%s (%d/%d tasks done)", change.Name, change.Done, change.Total))
		for _, requirement := range change.Requirements {
			_, _ = fmt.Fprintf(stdout, "  %s %s %s\n", requirement.Operation, requirement.Capability, requirement.Name)
		}
		_, _ = fmt.Fprintln(stdout, change.ProposalPath)
	}
	_, _ = fmt.Fprintln(stdout, i18n.Text(locale, "Archive:"))
	if len(bundle.Archive) == 0 {
		_, _ = fmt.Fprintln(stdout, i18n.Text(locale, "none"))
	}
	for _, archived := range bundle.Archive {
		_, _ = fmt.Fprintf(stdout, "%s %s %s\n", archived.Date, archived.Name, archived.Path)
	}
}
