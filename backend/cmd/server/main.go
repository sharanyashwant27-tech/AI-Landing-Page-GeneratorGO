package main

import (
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"landing-page-generator/internal/api"
	"landing-page-generator/internal/storage"

	"github.com/gin-contrib/cors"
	"github.com/gin-contrib/gzip"
	"github.com/gin-gonic/gin"
)

func securityHeaders() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("X-Content-Type-Options", "nosniff")
		c.Header("X-Frame-Options", "SAMEORIGIN")
		c.Header("Referrer-Policy", "strict-origin-when-cross-origin")
		c.Header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
		c.Header("Cross-Origin-Opener-Policy", "same-origin")
		c.Header("Cross-Origin-Resource-Policy", "same-origin")

		path := c.Request.URL.Path
		if strings.HasPrefix(path, "/assets/") {
			c.Header("Cache-Control", "public, max-age=31536000, immutable")
		} else if strings.HasPrefix(path, "/uploads/") {
			c.Header("Cache-Control", "public, max-age=86400")
		} else if path == "/" || strings.HasSuffix(path, ".html") {
			c.Header("Cache-Control", "no-cache")
		}

		c.Next()
	}
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8089"
	}

	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "./data/landing_pages.db"
	}

	db, err := storage.Init(dbPath)
	if err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	defer db.Close()

	if os.Getenv("GIN_MODE") == "" {
		gin.SetMode(gin.ReleaseMode)
	}

	r := gin.New()
	r.Use(gin.Logger(), gin.Recovery())
	r.Use(gzip.Gzip(gzip.DefaultCompression))
	r.Use(securityHeaders())

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173", "http://localhost:8089"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	handler := &api.ConfigHandler{DB: db}

	uploadDir := os.Getenv("UPLOAD_DIR")
	if uploadDir == "" {
		uploadDir = "../uploads"
	}
	if err := os.MkdirAll(uploadDir, 0755); err != nil {
		log.Fatalf("Failed to initialize upload directory: %v", err)
	}

	exportDir := os.Getenv("EXPORT_DIR")
	if exportDir == "" {
		exportDir = "../exports"
	}
	if err := os.MkdirAll(exportDir, 0755); err != nil {
		log.Fatalf("Failed to initialize export directory: %v", err)
	}

	uploadHandler := &api.UploadHandler{Dir: uploadDir}
	exportHandler := &api.ExportHandler{Dir: exportDir}
	generateHandler := &api.GenerateHandler{}
	docsHandler := &api.DocsHandler{}

	apiGroup := r.Group("/api")
	{
		apiGroup.GET("/openapi.yaml", docsHandler.OpenAPISpec)
		apiGroup.GET("/docs", docsHandler.SwaggerUI)

		apiGroup.GET("/health", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{"status": "ok"})
		})

		// Canonical project APIs
		apiGroup.GET("/project", handler.ListOrGet)
		apiGroup.POST("/project", handler.Create)
		apiGroup.PUT("/project/:id", handler.Update)
		apiGroup.DELETE("/project/:id", handler.Delete)
		apiGroup.POST("/upload", uploadHandler.UploadImage)
		apiGroup.POST("/export", exportHandler.Export)
		apiGroup.POST("/generate-json", generateHandler.GenerateJSON)

		// Legacy config APIs (backward compatible)
		apiGroup.GET("/configs", handler.List)
		apiGroup.POST("/configs/import", handler.Import)
		apiGroup.GET("/configs/:id", handler.Get)
		apiGroup.GET("/configs/:id/export", handler.Export)
		apiGroup.GET("/configs/:id/versions", handler.ListVersions)
		apiGroup.POST("/configs/:id/versions/:versionId/restore", handler.RestoreVersion)
		apiGroup.POST("/configs/:id/duplicate", handler.Duplicate)
		apiGroup.POST("/configs/:id/autosave", handler.Autosave)
		apiGroup.POST("/configs", handler.Create)
		apiGroup.PUT("/configs/:id", handler.Update)
		apiGroup.DELETE("/configs/:id", handler.Delete)
		apiGroup.POST("/validate", handler.Validate)
		apiGroup.POST("/uploads/images", uploadHandler.UploadImage)
	}

	r.StaticFS("/uploads", gin.Dir(uploadDir, false))

	staticDir := os.Getenv("STATIC_DIR")
	if staticDir == "" {
		staticDir = "./static"
	}

	if info, err := os.Stat(staticDir); err == nil && info.IsDir() {
		r.Static("/assets", filepath.Join(staticDir, "assets"))
		r.StaticFile("/vite.svg", filepath.Join(staticDir, "vite.svg"))
		r.NoRoute(func(c *gin.Context) {
			c.Header("Cache-Control", "no-cache")
			c.File(filepath.Join(staticDir, "index.html"))
		})
	}

	log.Printf("Server starting on http://localhost:%s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
