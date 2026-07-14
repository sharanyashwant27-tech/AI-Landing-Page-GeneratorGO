package templates

import (
	"embed"
	"encoding/json"
	"fmt"
)

//go:embed *.json
var templateFS embed.FS

// Load returns a deep-cloned template config map by industry id.
func Load(id string) (map[string]interface{}, error) {
	data, err := templateFS.ReadFile(id + ".json")
	if err != nil {
		return nil, fmt.Errorf("template %q not found", id)
	}

	var config map[string]interface{}
	if err := json.Unmarshal(data, &config); err != nil {
		return nil, fmt.Errorf("invalid template %q", id)
	}

	cloned, err := json.Marshal(config)
	if err != nil {
		return nil, err
	}
	var out map[string]interface{}
	if err := json.Unmarshal(cloned, &out); err != nil {
		return nil, err
	}
	return out, nil
}
