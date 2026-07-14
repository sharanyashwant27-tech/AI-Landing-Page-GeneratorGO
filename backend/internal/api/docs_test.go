package api

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestDocsHandler_OpenAPISpec(t *testing.T) {
	gin.SetMode(gin.TestMode)
	handler := &DocsHandler{}

	w := httptest.NewRecorder()
	c, _ := gin.CreateTestContext(w)
	handler.OpenAPISpec(c)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", w.Code, http.StatusOK)
	}
	if !strings.Contains(w.Body.String(), "openapi:") {
		t.Fatal("response should contain OpenAPI document")
	}
}

func TestDocsHandler_SwaggerUI(t *testing.T) {
	gin.SetMode(gin.TestMode)
	handler := &DocsHandler{}

	w := httptest.NewRecorder()
	c, _ := gin.CreateTestContext(w)
	handler.SwaggerUI(c)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", w.Code, http.StatusOK)
	}
	if !strings.Contains(w.Body.String(), "swagger-ui") {
		t.Fatal("response should contain Swagger UI markup")
	}
}
