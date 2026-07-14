package services

import (
	_ "embed"
	"encoding/json"
	"fmt"
	"strings"
	"sync"

	"github.com/xeipuuv/gojsonschema"
)

//go:embed landing-page.schema.json
var schemaJSON []byte

var (
	schema     *gojsonschema.Schema
	schemaOnce sync.Once
	schemaErr  error
)

func loadSchema() (*gojsonschema.Schema, error) {
	schemaOnce.Do(func() {
		loader := gojsonschema.NewBytesLoader(schemaJSON)
		schema, schemaErr = gojsonschema.NewSchema(loader)
	})
	return schema, schemaErr
}

type Error struct {
	Path    string `json:"path"`
	Message string `json:"message"`
}

func ValidateConfigJSON(config string) (bool, []Error) {
	if !json.Valid([]byte(config)) {
		return false, []Error{{Path: "root", Message: "invalid JSON syntax"}}
	}

	s, err := loadSchema()
	if err != nil {
		return false, []Error{{Path: "root", Message: "schema load failed"}}
	}

	result, err := s.Validate(gojsonschema.NewStringLoader(config))
	if err != nil {
		return false, []Error{{Path: "root", Message: err.Error()}}
	}

	if result.Valid() {
		return true, nil
	}

	errors := make([]Error, 0, len(result.Errors()))
	for _, e := range result.Errors() {
		path := strings.TrimPrefix(e.Field(), ".")
		if path == "" {
			path = "root"
		}
		errors = append(errors, Error{
			Path:    path,
			Message: e.Description(),
		})
	}

	return false, errors
}

func ValidateConfigJSONString(config string) error {
	valid, errs := ValidateConfigJSON(config)
	if valid {
		return nil
	}
	if len(errs) == 0 {
		return fmt.Errorf("invalid configuration")
	}
	return fmt.Errorf("%s: %s", errs[0].Path, errs[0].Message)
}
