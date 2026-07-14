package api

import (
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

const maxImageSize int64 = 10 << 20

var allowedImageTypes = map[string]string{
	"image/jpeg": ".jpg",
	"image/png":  ".png",
	"image/webp": ".webp",
	"image/gif":  ".gif",
}

type UploadHandler struct {
	Dir string
}

func (h *UploadHandler) UploadImage(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxImageSize+(1<<20))

	header, err := c.FormFile("image")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "image file is required"})
		return
	}
	if header.Size <= 0 || header.Size > maxImageSize {
		c.JSON(http.StatusBadRequest, gin.H{"error": "image must be 10 MB or smaller"})
		return
	}

	file, err := header.Open()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "failed to read image"})
		return
	}
	defer file.Close()

	contentType, err := detectImageType(file)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	extension, allowed := allowedImageTypes[contentType]
	if !allowed {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "unsupported image type; use JPEG, PNG, WebP, or GIF",
		})
		return
	}

	if err := os.MkdirAll(h.Dir, 0755); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to prepare upload storage"})
		return
	}

	filename := uuid.New().String() + extension
	destination := filepath.Join(h.Dir, filename)
	output, err := os.OpenFile(destination, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0644)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to store image"})
		return
	}

	written, copyErr := io.Copy(output, io.LimitReader(file, maxImageSize+1))
	closeErr := output.Close()
	if copyErr != nil || closeErr != nil || written > maxImageSize {
		_ = os.Remove(destination)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to store image"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"url":          "/uploads/" + filename,
		"filename":     filename,
		"content_type": contentType,
		"size":         written,
	})
}

func detectImageType(file multipart.File) (string, error) {
	header := make([]byte, 512)
	n, err := file.Read(header)
	if err != nil && err != io.EOF {
		return "", fmt.Errorf("failed to inspect image")
	}
	if _, err := file.Seek(0, io.SeekStart); err != nil {
		return "", fmt.Errorf("failed to inspect image")
	}

	contentType := http.DetectContentType(header[:n])
	if _, allowed := allowedImageTypes[contentType]; !allowed {
		return contentType, fmt.Errorf("unsupported image type; use JPEG, PNG, WebP, or GIF")
	}
	return contentType, nil
}
