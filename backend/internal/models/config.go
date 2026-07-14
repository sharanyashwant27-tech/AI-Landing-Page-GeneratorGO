package models

import "time"

type LandingPageConfig struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Config    string    `json:"config"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type ConfigVersion struct {
	ID        string    `json:"id"`
	PageID    string    `json:"page_id"`
	Name      string    `json:"name"`
	Config    string    `json:"config"`
	CreatedAt time.Time `json:"created_at"`
}

type SaveConfigRequest struct {
	Name   string `json:"name" binding:"required"`
	Config string `json:"config" binding:"required"`
}

type UpdateConfigRequest struct {
	Name   string `json:"name"`
	Config string `json:"config"`
}

type ImportConfigRequest struct {
	Name   string `json:"name"`
	Config string `json:"config" binding:"required"`
}

type AutosaveRequest struct {
	Name   string `json:"name"`
	Config string `json:"config" binding:"required"`
}
