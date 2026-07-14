package services

import (
	"os"
	"strings"
	"testing"
)

func loadStartupTemplate(t *testing.T) string {
	t.Helper()
	data, err := os.ReadFile("../templates/startup.json")
	if err != nil {
		t.Fatalf("read startup template: %v", err)
	}
	return string(data)
}

func TestValidateConfigJSON_ValidStartupTemplate(t *testing.T) {
	valid, errs := ValidateConfigJSON(loadStartupTemplate(t))
	if !valid {
		t.Fatalf("expected valid config, got errors: %+v", errs)
	}
}

func TestValidateConfigJSON_InvalidSyntax(t *testing.T) {
	valid, errs := ValidateConfigJSON(`{not json`)
	if valid {
		t.Fatal("expected invalid JSON to fail validation")
	}
	if len(errs) != 1 || errs[0].Path != "root" {
		t.Fatalf("unexpected errors: %+v", errs)
	}
}

func TestValidateConfigJSON_MissingHeroHeadline(t *testing.T) {
	config := strings.Replace(
		loadStartupTemplate(t),
		`"headline": "Launch Your Startup in Days, Not Months"`,
		`"headline": ""`,
		1,
	)
	valid, errs := ValidateConfigJSON(config)
	if valid {
		t.Fatal("expected empty hero headline to fail validation")
	}
	if len(errs) == 0 {
		t.Fatal("expected at least one validation error")
	}
}

func TestValidateConfigJSONString_ReturnsError(t *testing.T) {
	err := ValidateConfigJSONString(`{}`)
	if err == nil {
		t.Fatal("expected validation error for empty object")
	}
}
