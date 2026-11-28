package i18n

import (
	"strings"
	"testing"
)

func TestSimplifiedChineseIsSupportedAndNamed(t *testing.T) {
	if !IsSupported(SimplifiedZH) {
		t.Fatalf("IsSupported(%q) = false", SimplifiedZH)
	}

	languages := SupportedLanguages()
	if len(languages) != 3 {
		t.Fatalf("SupportedLanguages() returned %d entries, want 3", len(languages))
	}
	if got := Name(SimplifiedZH, SimplifiedZH); got != "简体中文" {
		t.Errorf("Name(SimplifiedZH, SimplifiedZH) = %q", got)
	}
	if got := Name(TraditionalZH, SimplifiedZH); got != "繁体中文" {
		t.Errorf("Name(TraditionalZH, SimplifiedZH) = %q", got)
	}
	if got := Name(English, SimplifiedZH); got != "英语" {
		t.Errorf("Name(English, SimplifiedZH) = %q", got)
	}
	if got := Name(SimplifiedZH, TraditionalZH); got != "簡體中文" {
		t.Errorf("Name(SimplifiedZH, TraditionalZH) = %q", got)
	}
}

func TestSimplifiedChineseCatalogCoversTraditionalChineseCatalog(t *testing.T) {
	for key := range traditionalChinese {
		if _, ok := simplifiedChinese[key]; !ok {
			t.Errorf("simplified Chinese catalog is missing key %q", key)
		}
	}
}

func TestSimplifiedChineseCatalogConvertsTraditionalOnlyCharacters(t *testing.T) {
	traditionalOnly := "內沒於狀為個徑級記陣務區執將專巢敗產異規設連閉備復無結進項須塊準號裝該預態構稱語寫數暫標碼複擇機輸選錄優儲檔檢舊鎖題證釋權讀變顯驗體"
	for key, message := range simplifiedChinese {
		for _, character := range traditionalOnly {
			if strings.ContainsRune(message, character) {
				t.Errorf("simplified translation for %q still contains traditional character %q: %q", key, character, message)
			}
		}
	}
}

func TestSimplifiedChineseFormatsMessages(t *testing.T) {
	if got, want := Text(SimplifiedZH, "Speclet version: %s", "dev+1234567"), "Speclet 版本：dev+1234567"; got != want {
		t.Errorf("Text() = %q, want %q", got, want)
	}
	if got, want := Text(SimplifiedZH, "%s (%d/%d tasks done)", "feature", 2, 4), "feature（2/4 项任务已完成）"; got != want {
		t.Errorf("Text() = %q, want %q", got, want)
	}
}
