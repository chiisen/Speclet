package cli

import (
	"fmt"
	"io"

	specletskill "github.com/chiisen/speclet/skills/speclet"
)

func runAgent(args []string, stdout, stderr io.Writer, locale string) int {
	if len(args) != 1 || args[0] != "skill" {
		return fail(stderr, locale, "usage: speclet agent skill")
	}
	_, _ = fmt.Fprint(stdout, specletskill.Markdown)
	return 0
}
