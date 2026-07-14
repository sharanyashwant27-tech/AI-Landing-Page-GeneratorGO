package api

import (
	"net/http"

	"landing-page-generator/internal/services"

	"github.com/gin-gonic/gin"
)

type GenerateHandler struct{}

func (h *GenerateHandler) GenerateJSON(c *gin.Context) {
	var body struct {
		Description string `json:"description" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "description is required"})
		return
	}

	result, err := services.GenerateFromDescription(body.Description)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, result)
}
