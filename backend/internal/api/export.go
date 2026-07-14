package api

import (
	"archive/zip"
	"bytes"
	"encoding/json"
	"fmt"
	"html"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"time"

	"landing-page-generator/internal/services"

	"github.com/gin-gonic/gin"
)

type ExportHandler struct {
	Dir string
}

type exportRequest struct {
	Format string `json:"format" binding:"required"`
	Config string `json:"config" binding:"required"`
	Name   string `json:"name"`
}

func (h *ExportHandler) Export(c *gin.Context) {
	var req exportRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "format and config are required"})
		return
	}

	if err := services.ValidateConfigJSONString(req.Config); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var data map[string]interface{}
	if err := json.Unmarshal([]byte(req.Config), &data); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid config JSON"})
		return
	}

	slug := slugify(req.Name, data)
	format := strings.ToLower(strings.TrimSpace(req.Format))
	stamp := time.Now().UTC().Format("20060102-150405")

	switch format {
	case "json":
		filename := slug + ".json"
		payload := []byte(req.Config)
		h.persistExport(fmt.Sprintf("%s-%s.json", slug, stamp), payload)
		c.Header("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"`, filename))
		c.Data(http.StatusOK, "application/json", payload)
		return

	case "html":
		page := generateHTML(data)
		filename := slug + ".html"
		payload := []byte(page)
		h.persistExport(fmt.Sprintf("%s-%s.html", slug, stamp), payload)
		c.Header("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"`, filename))
		c.Data(http.StatusOK, "text/html; charset=utf-8", payload)
		return

	case "zip":
		buf, err := buildExportZip(slug, req.Config, data)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create export archive"})
			return
		}
		filename := slug + "-export.zip"
		h.persistExport(fmt.Sprintf("%s-%s.zip", slug, stamp), buf.Bytes())
		c.Header("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"`, filename))
		c.Data(http.StatusOK, "application/zip", buf.Bytes())
		return

	default:
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "unsupported format; use json, html, or zip",
		})
	}
}

func (h *ExportHandler) persistExport(filename string, payload []byte) {
	if h.Dir == "" || len(payload) == 0 {
		return
	}
	if err := os.MkdirAll(h.Dir, 0755); err != nil {
		return
	}
	_ = os.WriteFile(filepath.Join(h.Dir, filename), payload, 0644)
}

func slugify(name string, data map[string]interface{}) string {
	if strings.TrimSpace(name) != "" {
		return sanitizeSlug(name)
	}
	if site, ok := data["site"].(map[string]interface{}); ok {
		if title, ok := site["title"].(string); ok && title != "" {
			return sanitizeSlug(title)
		}
	}
	return "landing-page"
}

var slugRe = regexp.MustCompile(`[^a-z0-9]+`)

func sanitizeSlug(value string) string {
	s := strings.ToLower(strings.TrimSpace(value))
	s = slugRe.ReplaceAllString(s, "-")
	s = strings.Trim(s, "-")
	if s == "" {
		return "landing-page"
	}
	return s
}

func buildExportZip(slug, config string, data map[string]interface{}) (*bytes.Buffer, error) {
	buf := new(bytes.Buffer)
	w := zip.NewWriter(buf)

	files := map[string]string{
		slug + ".json": config,
		slug + ".html": generateHTML(data),
		"robots.txt":   "User-agent: *\nAllow: /\n",
		"sitemap.xml":  generateSitemap(slug),
	}

	for name, content := range files {
		f, err := w.Create(name)
		if err != nil {
			return nil, err
		}
		if _, err := f.Write([]byte(content)); err != nil {
			return nil, err
		}
	}

	if err := w.Close(); err != nil {
		return nil, err
	}
	return buf, nil
}

func generateSitemap(slug string) string {
	return fmt.Sprintf(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://%s.example.com/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`, slug)
}

func generateHTML(data map[string]interface{}) string {
	title := "Landing Page"
	description := ""
	if site, ok := data["site"].(map[string]interface{}); ok {
		if t, ok := site["title"].(string); ok {
			title = t
		}
		if d, ok := site["description"].(string); ok {
			description = d
		}
	}

	fontFamily := "system-ui, -apple-system, sans-serif"
	fontLink := ""
	if theme, ok := data["theme"].(map[string]interface{}); ok {
		if ff, ok := theme["fontFamily"].(string); ok && strings.TrimSpace(ff) != "" {
			fontFamily = ff
		}
		if fu, ok := theme["fontUrl"].(string); ok && strings.TrimSpace(fu) != "" {
			fontLink = fmt.Sprintf(`  <link rel="stylesheet" href="%s">`, html.EscapeString(fu))
		}
	}

	customCSS := ""
	if css, ok := data["customCss"].(string); ok {
		lower := strings.ToLower(css)
		if !strings.Contains(lower, "@import") &&
			!strings.Contains(lower, "javascript:") &&
			!strings.Contains(lower, "url(http") {
			customCSS = css
		}
	}

	var sections strings.Builder
	if navbar := renderNavbar(data); navbar != "" {
		sections.WriteString(navbar)
	}
	if hero := renderHero(data); hero != "" {
		sections.WriteString(hero)
	}
	if features := renderFeatures(data); features != "" {
		sections.WriteString(features)
	}
	if pricing := renderPricing(data); pricing != "" {
		sections.WriteString(pricing)
	}
	if faq := renderFAQ(data); faq != "" {
		sections.WriteString(faq)
	}
	if testimonials := renderTestimonials(data); testimonials != "" {
		sections.WriteString(testimonials)
	}
	if footer := renderFooter(data); footer != "" {
		sections.WriteString(footer)
	}

	return fmt.Sprintf(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>%s</title>
  <meta name="description" content="%s">
%s
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: %s; line-height: 1.6; color: #0f172a; background: #f8fafc; }
    a { color: inherit; text-decoration: none; }
    .container { max-width: 72rem; margin: 0 auto; padding: 0 1.5rem; }
    .section { padding: 4rem 1.5rem; }
    .nav { display: flex; align-items: center; justify-content: space-between; padding: 1rem 1.5rem; border-bottom: 1px solid #e2e8f0; background: rgba(255,255,255,0.9); position: sticky; top: 0; }
    .nav-logo { font-size: 1.25rem; font-weight: 700; color: #4f46e5; }
    .nav-links { display: flex; gap: 1.5rem; align-items: center; }
    .btn { display: inline-block; padding: 0.75rem 1.5rem; border-radius: 0.75rem; font-weight: 600; color: #fff; background: #4f46e5; }
    .grid-3 { display: grid; gap: 1.5rem; }
    @media (min-width: 768px) { .grid-3 { grid-template-columns: repeat(3, 1fr); } }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 1rem; padding: 1.5rem; }
    .muted { color: #64748b; }
    .text-center { text-align: center; }
    .hero-title { font-size: clamp(2rem, 5vw, 3.5rem); font-weight: 800; line-height: 1.1; }
    .footer { border-top: 1px solid #e2e8f0; padding: 2rem 1.5rem; background: #fff; }
    %s
  </style>
</head>
<body data-landing-page-root>
%s
</body>
</html>`, html.EscapeString(title), html.EscapeString(description), fontLink, html.EscapeString(fontFamily), customCSS, sections.String())
}

func renderNavbar(data map[string]interface{}) string {
	navbar, ok := data["navbar"].(map[string]interface{})
	if !ok {
		return ""
	}
	logo := asString(navbar["logo"])
	ctaText := asString(navbar["ctaText"])
	ctaLink := asString(navbar["ctaLink"])
	if ctaLink == "" {
		ctaLink = "#"
	}

	var links strings.Builder
	if items, ok := navbar["links"].([]interface{}); ok {
		for _, item := range items {
			link, ok := item.(map[string]interface{})
			if !ok {
				continue
			}
			label := html.EscapeString(asString(link["label"]))
			href := html.EscapeString(asString(link["href"]))
			links.WriteString(fmt.Sprintf(`<a class="muted" href="%s">%s</a>`, href, label))
		}
	}

	return fmt.Sprintf(`<nav class="nav"><div class="container" style="display:flex;align-items:center;justify-content:space-between;width:100%%"><span class="nav-logo">%s</span><div class="nav-links">%s<a class="btn" href="%s">%s</a></div></div></nav>`,
		html.EscapeString(logo), links.String(), html.EscapeString(ctaLink), html.EscapeString(ctaText))
}

func renderHero(data map[string]interface{}) string {
	hero, ok := data["hero"].(map[string]interface{})
	if !ok {
		return ""
	}
	headline := html.EscapeString(asString(hero["headline"]))
	subheadline := html.EscapeString(asString(hero["subheadline"]))
	buttonText := html.EscapeString(asString(hero["buttonText"]))
	buttonLink := html.EscapeString(asString(hero["buttonLink"]))
	if buttonLink == "" {
		buttonLink = "#"
	}

	return fmt.Sprintf(`<section class="section"><div class="container text-center"><h1 class="hero-title">%s</h1><p class="muted" style="margin-top:1rem;max-width:42rem;margin-inline:auto">%s</p><div style="margin-top:2rem"><a class="btn" href="%s">%s</a></div></div></section>`,
		headline, subheadline, buttonLink, buttonText)
}

func renderFeatures(data map[string]interface{}) string {
	items, ok := data["features"].([]interface{})
	if !ok || len(items) == 0 {
		return ""
	}

	var cards strings.Builder
	for _, item := range items {
		feature, ok := item.(map[string]interface{})
		if !ok {
			continue
		}
		cards.WriteString(fmt.Sprintf(`<div class="card"><h3>%s</h3><p class="muted" style="margin-top:0.5rem">%s</p></div>`,
			html.EscapeString(asString(feature["title"])),
			html.EscapeString(asString(feature["description"])),
		))
	}

	return fmt.Sprintf(`<section class="section" id="features"><div class="container"><h2 class="text-center" style="margin-bottom:2rem">Features</h2><div class="grid-3">%s</div></div></section>`, cards.String())
}

func renderPricing(data map[string]interface{}) string {
	items, ok := data["pricing"].([]interface{})
	if !ok || len(items) == 0 {
		return ""
	}

	var cards strings.Builder
	for _, item := range items {
		plan, ok := item.(map[string]interface{})
		if !ok {
			continue
		}
		cards.WriteString(fmt.Sprintf(`<div class="card text-center"><h3>%s</h3><p style="font-size:2rem;font-weight:700;margin:1rem 0">%s</p></div>`,
			html.EscapeString(asString(plan["plan"])),
			html.EscapeString(asString(plan["price"])),
		))
	}

	return fmt.Sprintf(`<section class="section" id="pricing"><div class="container"><h2 class="text-center" style="margin-bottom:2rem">Pricing</h2><div class="grid-3">%s</div></div></section>`, cards.String())
}

func renderFAQ(data map[string]interface{}) string {
	faq, ok := data["faq"].(map[string]interface{})
	if !ok {
		return ""
	}
	items, ok := faq["items"].([]interface{})
	if !ok || len(items) == 0 {
		return ""
	}

	var blocks strings.Builder
	for _, item := range items {
		entry, ok := item.(map[string]interface{})
		if !ok {
			continue
		}
		blocks.WriteString(fmt.Sprintf(`<div class="card" style="margin-bottom:0.75rem"><strong>%s</strong><p class="muted" style="margin-top:0.5rem">%s</p></div>`,
			html.EscapeString(asString(entry["question"])),
			html.EscapeString(asString(entry["answer"])),
		))
	}

	title := html.EscapeString(asString(faq["title"]))
	if title == "" {
		title = "FAQ"
	}

	return fmt.Sprintf(`<section class="section" id="faq"><div class="container"><h2 class="text-center" style="margin-bottom:2rem">%s</h2>%s</div></section>`, title, blocks.String())
}

func renderTestimonials(data map[string]interface{}) string {
	items, ok := data["testimonials"].([]interface{})
	if !ok || len(items) == 0 {
		return ""
	}

	var cards strings.Builder
	for _, item := range items {
		testimonial, ok := item.(map[string]interface{})
		if !ok {
			continue
		}
		cards.WriteString(fmt.Sprintf(`<div class="card"><p>"%s"</p><p class="muted" style="margin-top:1rem"><strong>%s</strong> — %s</p></div>`,
			html.EscapeString(asString(testimonial["message"])),
			html.EscapeString(asString(testimonial["name"])),
			html.EscapeString(asString(testimonial["company"])),
		))
	}

	return fmt.Sprintf(`<section class="section"><div class="container"><h2 class="text-center" style="margin-bottom:2rem">Testimonials</h2><div class="grid-3">%s</div></div></section>`, cards.String())
}

func renderFooter(data map[string]interface{}) string {
	footer, ok := data["footer"].(map[string]interface{})
	if !ok {
		return ""
	}
	return fmt.Sprintf(`<footer class="footer"><div class="container text-center muted">%s</div></footer>`,
		html.EscapeString(asString(footer["copyright"])))
}

func asString(value interface{}) string {
	if value == nil {
		return ""
	}
	if s, ok := value.(string); ok {
		return s
	}
	return fmt.Sprint(value)
}
