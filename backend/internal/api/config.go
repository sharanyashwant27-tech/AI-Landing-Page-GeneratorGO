package api

import (
	"database/sql"
	"fmt"
	"net/http"
	"strings"
	"time"

	"landing-page-generator/internal/models"
	"landing-page-generator/internal/services"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

const maxVersionsPerPage = 50

type ConfigHandler struct {
	DB *sql.DB
}

func (h *ConfigHandler) saveVersion(pageID, name, config string) error {
	versionID := uuid.New().String()
	now := time.Now().UTC()
	_, err := h.DB.Exec(`
		INSERT INTO landing_page_versions (id, page_id, name, config, created_at)
		VALUES (?, ?, ?, ?, ?)
	`, versionID, pageID, name, config, now)
	if err != nil {
		return err
	}

	_, err = h.DB.Exec(`
		DELETE FROM landing_page_versions
		WHERE page_id = ? AND id NOT IN (
			SELECT id FROM landing_page_versions
			WHERE page_id = ?
			ORDER BY created_at DESC
			LIMIT ?
		)
	`, pageID, pageID, maxVersionsPerPage)
	return err
}

func (h *ConfigHandler) ListOrGet(c *gin.Context) {
	if id := strings.TrimSpace(c.Query("id")); id != "" {
		h.GetByID(c, id)
		return
	}
	h.List(c)
}

func (h *ConfigHandler) GetByID(c *gin.Context, id string) {
	var cfg models.LandingPageConfig
	err := h.DB.QueryRow(`
		SELECT id, name, config, created_at, updated_at
		FROM landing_pages WHERE id = ?
	`, id).Scan(&cfg.ID, &cfg.Name, &cfg.Config, &cfg.CreatedAt, &cfg.UpdatedAt)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "project not found"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get project"})
		return
	}

	c.JSON(http.StatusOK, cfg)
}

func (h *ConfigHandler) List(c *gin.Context) {
	query := strings.TrimSpace(c.Query("q"))
	var rows *sql.Rows
	var err error

	if query != "" {
		like := "%" + strings.ToLower(query) + "%"
		rows, err = h.DB.Query(`
			SELECT id, name, config, created_at, updated_at
			FROM landing_pages
			WHERE LOWER(name) LIKE ?
			ORDER BY updated_at DESC
		`, like)
	} else {
		rows, err = h.DB.Query(`
			SELECT id, name, config, created_at, updated_at
			FROM landing_pages
			ORDER BY updated_at DESC
		`)
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list configs"})
		return
	}
	defer rows.Close()

	var configs []models.LandingPageConfig
	for rows.Next() {
		var cfg models.LandingPageConfig
		if err := rows.Scan(&cfg.ID, &cfg.Name, &cfg.Config, &cfg.CreatedAt, &cfg.UpdatedAt); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to scan config"})
			return
		}
		configs = append(configs, cfg)
	}

	if configs == nil {
		configs = []models.LandingPageConfig{}
	}

	c.JSON(http.StatusOK, configs)
}

func (h *ConfigHandler) Get(c *gin.Context) {
	id := c.Param("id")

	var cfg models.LandingPageConfig
	err := h.DB.QueryRow(`
		SELECT id, name, config, created_at, updated_at
		FROM landing_pages WHERE id = ?
	`, id).Scan(&cfg.ID, &cfg.Name, &cfg.Config, &cfg.CreatedAt, &cfg.UpdatedAt)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "config not found"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get config"})
		return
	}

	c.JSON(http.StatusOK, cfg)
}

func (h *ConfigHandler) Create(c *gin.Context) {
	var req models.SaveConfigRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	if err := services.ValidateConfigJSONString(req.Config); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	id := uuid.New().String()
	now := time.Now().UTC()

	_, err := h.DB.Exec(`
		INSERT INTO landing_pages (id, name, config, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?)
	`, id, req.Name, req.Config, now, now)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to save config"})
		return
	}

	_ = h.saveVersion(id, req.Name, req.Config)

	c.JSON(http.StatusCreated, models.LandingPageConfig{
		ID:        id,
		Name:      req.Name,
		Config:    req.Config,
		CreatedAt: now,
		UpdatedAt: now,
	})
}

func (h *ConfigHandler) Update(c *gin.Context) {
	id := c.Param("id")

	var req models.UpdateConfigRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	if req.Config != "" {
		if err := services.ValidateConfigJSONString(req.Config); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
	}

	var existing models.LandingPageConfig
	err := h.DB.QueryRow(`
		SELECT id, name, config, created_at, updated_at
		FROM landing_pages WHERE id = ?
	`, id).Scan(&existing.ID, &existing.Name, &existing.Config, &existing.CreatedAt, &existing.UpdatedAt)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "config not found"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get config"})
		return
	}

	name := existing.Name
	if req.Name != "" {
		name = req.Name
	}
	config := existing.Config
	if req.Config != "" {
		config = req.Config
	}

	_ = h.saveVersion(id, existing.Name, existing.Config)

	now := time.Now().UTC()
	_, err = h.DB.Exec(`
		UPDATE landing_pages SET name = ?, config = ?, updated_at = ? WHERE id = ?
	`, name, config, now, id)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update config"})
		return
	}

	c.JSON(http.StatusOK, models.LandingPageConfig{
		ID:        id,
		Name:      name,
		Config:    config,
		CreatedAt: existing.CreatedAt,
		UpdatedAt: now,
	})
}

func (h *ConfigHandler) Autosave(c *gin.Context) {
	id := c.Param("id")

	var req models.AutosaveRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	if err := services.ValidateConfigJSONString(req.Config); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var existing models.LandingPageConfig
	err := h.DB.QueryRow(`
		SELECT id, name, config, created_at, updated_at
		FROM landing_pages WHERE id = ?
	`, id).Scan(&existing.ID, &existing.Name, &existing.Config, &existing.CreatedAt, &existing.UpdatedAt)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "config not found"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get config"})
		return
	}

	if existing.Config == req.Config && (req.Name == "" || req.Name == existing.Name) {
		c.JSON(http.StatusOK, gin.H{"autosaved": false, "updated_at": existing.UpdatedAt})
		return
	}

	name := existing.Name
	if req.Name != "" {
		name = req.Name
	}

	_ = h.saveVersion(id, existing.Name, existing.Config)

	now := time.Now().UTC()
	_, err = h.DB.Exec(`
		UPDATE landing_pages SET name = ?, config = ?, updated_at = ? WHERE id = ?
	`, name, req.Config, now, id)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to autosave config"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"autosaved":  true,
		"updated_at": now,
		"id":         id,
		"name":       name,
	})
}

func (h *ConfigHandler) Delete(c *gin.Context) {
	id := c.Param("id")

	result, err := h.DB.Exec(`DELETE FROM landing_pages WHERE id = ?`, id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete config"})
		return
	}

	rows, _ := result.RowsAffected()
	if rows == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "config not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "deleted successfully"})
}

func (h *ConfigHandler) Duplicate(c *gin.Context) {
	id := c.Param("id")

	var existing models.LandingPageConfig
	err := h.DB.QueryRow(`
		SELECT id, name, config, created_at, updated_at
		FROM landing_pages WHERE id = ?
	`, id).Scan(&existing.ID, &existing.Name, &existing.Config, &existing.CreatedAt, &existing.UpdatedAt)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "config not found"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get config"})
		return
	}

	newID := uuid.New().String()
	newName := existing.Name + " (Copy)"
	now := time.Now().UTC()

	_, err = h.DB.Exec(`
		INSERT INTO landing_pages (id, name, config, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?)
	`, newID, newName, existing.Config, now, now)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to duplicate config"})
		return
	}

	_ = h.saveVersion(newID, newName, existing.Config)

	c.JSON(http.StatusCreated, models.LandingPageConfig{
		ID:        newID,
		Name:      newName,
		Config:    existing.Config,
		CreatedAt: now,
		UpdatedAt: now,
	})
}

func (h *ConfigHandler) Export(c *gin.Context) {
	id := c.Param("id")

	var cfg models.LandingPageConfig
	err := h.DB.QueryRow(`
		SELECT id, name, config, created_at, updated_at
		FROM landing_pages WHERE id = ?
	`, id).Scan(&cfg.ID, &cfg.Name, &cfg.Config, &cfg.CreatedAt, &cfg.UpdatedAt)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "config not found"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get config"})
		return
	}

	filename := strings.ReplaceAll(strings.ToLower(cfg.Name), " ", "-") + ".json"
	c.Header("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"`, filename))
	c.Data(http.StatusOK, "application/json", []byte(cfg.Config))
}

func (h *ConfigHandler) Import(c *gin.Context) {
	var req models.ImportConfigRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	if err := services.ValidateConfigJSONString(req.Config); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	name := req.Name
	if name == "" {
		name = "Imported Project"
	}

	id := uuid.New().String()
	now := time.Now().UTC()

	_, err := h.DB.Exec(`
		INSERT INTO landing_pages (id, name, config, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?)
	`, id, name, req.Config, now, now)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to import config"})
		return
	}

	_ = h.saveVersion(id, name, req.Config)

	c.JSON(http.StatusCreated, models.LandingPageConfig{
		ID:        id,
		Name:      name,
		Config:    req.Config,
		CreatedAt: now,
		UpdatedAt: now,
	})
}

func (h *ConfigHandler) ListVersions(c *gin.Context) {
	pageID := c.Param("id")

	rows, err := h.DB.Query(`
		SELECT id, page_id, name, config, created_at
		FROM landing_page_versions
		WHERE page_id = ?
		ORDER BY created_at DESC
		LIMIT ?
	`, pageID, maxVersionsPerPage)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list versions"})
		return
	}
	defer rows.Close()

	var versions []models.ConfigVersion
	for rows.Next() {
		var v models.ConfigVersion
		if err := rows.Scan(&v.ID, &v.PageID, &v.Name, &v.Config, &v.CreatedAt); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to scan version"})
			return
		}
		versions = append(versions, v)
	}

	if versions == nil {
		versions = []models.ConfigVersion{}
	}

	c.JSON(http.StatusOK, versions)
}

func (h *ConfigHandler) RestoreVersion(c *gin.Context) {
	pageID := c.Param("id")
	versionID := c.Param("versionId")

	var version models.ConfigVersion
	err := h.DB.QueryRow(`
		SELECT id, page_id, name, config, created_at
		FROM landing_page_versions
		WHERE id = ? AND page_id = ?
	`, versionID, pageID).Scan(&version.ID, &version.PageID, &version.Name, &version.Config, &version.CreatedAt)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "version not found"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get version"})
		return
	}

	var existing models.LandingPageConfig
	err = h.DB.QueryRow(`
		SELECT id, name, config, created_at, updated_at
		FROM landing_pages WHERE id = ?
	`, pageID).Scan(&existing.ID, &existing.Name, &existing.Config, &existing.CreatedAt, &existing.UpdatedAt)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "config not found"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get config"})
		return
	}

	_ = h.saveVersion(pageID, existing.Name, existing.Config)

	now := time.Now().UTC()
	_, err = h.DB.Exec(`
		UPDATE landing_pages SET config = ?, updated_at = ? WHERE id = ?
	`, version.Config, now, pageID)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to restore version"})
		return
	}

	c.JSON(http.StatusOK, models.LandingPageConfig{
		ID:        pageID,
		Name:      existing.Name,
		Config:    version.Config,
		CreatedAt: existing.CreatedAt,
		UpdatedAt: now,
	})
}

func (h *ConfigHandler) Validate(c *gin.Context) {
	var body struct {
		Config string `json:"config" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	valid, errors := services.ValidateConfigJSON(body.Config)
	if !valid {
		c.JSON(http.StatusBadRequest, gin.H{
			"valid":  false,
			"errors": errors,
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{"valid": true, "errors": []services.Error{}})
}
